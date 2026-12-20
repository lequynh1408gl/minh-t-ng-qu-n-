import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '16mb' }));

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

function createAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function parseJsonOutput(text: string | undefined): Record<string, unknown> {
  const raw = (text ?? '').trim();
  if (!raw) {
    throw new Error('EMPTY_AI_RESPONSE');
  }
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

function handleAiError(res: express.Response, err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  console.error('[Minh Tướng Quán AI Error]:', msg);

  if (msg.includes('MISSING_GEMINI_API_KEY')) {
    return res.status(503).json({
      error:
        'Hệ thống chưa được cấu hình khóa API Gemini ở máy chủ. Vui lòng kiểm tra phần Cài đặt > Bí mật (Secrets).',
    });
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return res.status(401).json({
      error:
        'Khóa API Gemini không hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra lại trong Cài đặt > Bí mật.',
    });
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error:
        'Hệ thống đã chạm giới hạn lượt gọi AI tạm thời. Vui lòng đợi ít phút hoặc nâng cấp hạn mức khóa API trong Cài đặt > Bí mật.',
    });
  }
  if (msg.includes('EMPTY_AI_RESPONSE') || msg.includes('JSON')) {
    return res.status(502).json({
      error:
        'Dữ liệu phân tích trả về chưa đầy đủ định dạng. Vui lòng thử phân tích lại.',
    });
  }
  return res.status(500).json({
    error: 'Không thể kết nối tới dịch vụ phân tích AI lúc này. Vui lòng thử lại sau ít phút.',
  });
}

// 1. Phân tích Hoa Ấn (Vân tay)
app.post('/api/analyze/hoa-an', async (req, res) => {
  try {
    const { imageBase64, mimeType, qualitySummary } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      qualitySummary?: string;
    };

    if (!imageBase64) {
      return res.status(400).json({ error: 'Thiếu dữ liệu hình ảnh vân tay.' });
    }

    const ai = createAiClient();
    const systemInstruction = `Bạn là chuyên viên phân tích hình thái học vân tay (Sinh trắc vân tay & Hoa Ấn văn hóa Á Đông) tại Minh Tướng Quán.
NGUYÊN TẮC TRUNG THỰC TUYỆT ĐỐI:
1. Kiểm tra kỹ ảnh đầu vào: đây có phải là ảnh đầu ngón tay / dấu vân tay thật sự rõ đường vân (ridge) hay không?
2. Nếu ảnh KHÔNG phải vân tay, hoặc quá mờ, quá tối, lóa sáng, mất vùng tâm khiến không thể xác định chắc chắn hình thái đường vân: BẮT BUỘC đặt "isAcceptable": false và nêu lý do cụ thể bằng tiếng Việt ở "rejectionReason", KHÔNG BAO GIỜ bịa kết quả.
3. Nếu ảnh đủ rõ để quan sát đường vân ("isAcceptable": true):
   - Phân loại "patternGroup" đúng một trong 3 giá trị: "Vân Cung", "Vân Móc", hoặc "Vân Xoáy".
   - Phân biệt rạch ròi giữa quan sát hình thái vật lý (số tâm, số giao điểm delta, hướng xoáy/móc, mật độ vân) và phần luận giải tham khảo văn hóa (ghi rõ mang tính giải trí, chiêm nghiệm).
   - Toàn bộ nội dung dùng 100% tiếng Việt tự nhiên, tinh tế, không lẫn tiếng Anh (trừ thuật ngữ chuyên môn có thể chú thích ngắn nếu cần nhưng ưu tiên tiếng Việt hoàn toàn).
   - Tuyệt đối không suy đoán trí thông minh IQ, bệnh lý, sức khỏe hay khẳng định tương lai.`;

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: systemInstruction,
      input: [
        {
          type: 'image',
          mime_type: mimeType || 'image/jpeg',
          data: imageBase64,
        },
        {
          type: 'text',
          text: `Hãy kiểm tra chất lượng ảnh và phân tích hình thái vân tay trong ảnh này. Ghi chú đo lường sơ bộ từ trình duyệt: ${qualitySummary || 'Không có'}. Trả về đúng cấu trúc JSON yêu cầu.`,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isAcceptable: { type: 'boolean' },
            rejectionReason: { type: 'string' },
            qualityNote: { type: 'string' },
            patternGroup: {
              type: 'string',
              enum: ['Vân Cung', 'Vân Móc', 'Vân Xoáy'],
            },
            subtypeName: { type: 'string' },
            structuralFeatures: {
              type: 'object',
              properties: {
                ridgeFlow: { type: 'string' },
                coreCount: { type: 'integer' },
                deltaCount: { type: 'integer' },
                ridgeDensity: { type: 'string' },
                symmetry: { type: 'string' },
              },
              required: ['ridgeFlow', 'coreCount', 'deltaCount', 'ridgeDensity', 'symmetry'],
            },
            diagramPoints: {
              type: 'object',
              properties: {
                cores: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      x: { type: 'number' },
                      y: { type: 'number' },
                      label: { type: 'string' },
                    },
                    required: ['x', 'y', 'label'],
                  },
                },
                deltas: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      x: { type: 'number' },
                      y: { type: 'number' },
                      label: { type: 'string' },
                    },
                    required: ['x', 'y', 'label'],
                  },
                },
              },
              required: ['cores', 'deltas'],
            },
            morphologicalExplanation: { type: 'string' },
            culturalInterpretation: {
              type: 'object',
              properties: {
                overview: { type: 'string' },
                strengths: { type: 'array', items: { type: 'string' } },
                pointsToNote: { type: 'array', items: { type: 'string' } },
                advice: { type: 'string' },
              },
              required: ['overview', 'strengths', 'pointsToNote', 'advice'],
            },
          },
          required: [
            'isAcceptable',
            'qualityNote',
            'patternGroup',
            'subtypeName',
            'structuralFeatures',
            'diagramPoints',
            'morphologicalExplanation',
            'culturalInterpretation',
          ],
        },
      },
    });

    const parsed = parseJsonOutput(interaction.output_text);
    return res.json(parsed);
  } catch (err) {
    return handleAiError(res, err);
  }
});

// 2. Phân tích Thủ Ấn (Chỉ tay)
app.post('/api/analyze/thu-an', async (req, res) => {
  try {
    const { imageBase64, mimeType, manualTraits } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      manualTraits?: Record<string, string>;
    };

    if (!imageBase64 && !manualTraits) {
      return res.status(400).json({ error: 'Cần cung cấp ảnh lòng bàn tay hoặc chọn đặc điểm thủ công.' });
    }

    const ai = createAiClient();
    const systemInstruction = `Bạn là học giả nghiên cứu Thủ Ấn (chỉ tay truyền thống Á Đông) tại Minh Tướng Quán.
NGUYÊN TẮC TRUNG THỰC:
1. Nếu người dùng gửi ảnh lòng bàn tay: trước hết kiểm tra ảnh có rõ lòng bàn tay và các đường chỉ chính (Sinh đạo, Trí đạo, Tâm đạo) hay không. Nếu ảnh không phải bàn tay, bị che khuất, quá mờ hoặc tối khiến không nhìn thấy chỉ tay -> đặt "isAcceptable": false và nêu rõ lý do bằng tiếng Việt trong "rejectionReason", KHÔNG bịa kết quả.
2. Nếu là phân tích dựa trên chọn đặc điểm thủ công (không có ảnh) hoặc ảnh đạt chuẩn:
   - Phân tích đủ: Sinh đạo, Trí đạo, Tâm đạo, Đường Định mệnh, Thất Gò (7 gò cơ bản trên lòng bàn tay) và các đặc điểm phụ nổi bật.
   - Luận giải cân bằng theo 3 giai đoạn: "Tiền vận", "Trung vận", "Hậu vận". Mỗi giai đoạn đều phải nêu rõ mặt tích cực, hạn chế/điểm cần lưu ý và lời khuyên cải thiện thực tế.
   - 100% tiếng Việt trang nhã, không chẩn đoán bệnh lý hay khẳng định số mệnh cố định.`;

    const contentBlocks: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (imageBase64) {
      contentBlocks.push({
        type: 'image',
        mime_type: mimeType || 'image/jpeg',
        data: imageBase64,
      });
    }

    const traitDescription = manualTraits
      ? `Các đặc điểm người dùng tự chọn thêm/thủ công: ${JSON.stringify(manualTraits)}`
      : 'Không có mô tả thủ công đi kèm.';

    contentBlocks.push({
      type: 'text',
      text: `${
        imageBase64
          ? 'Hãy kiểm tra chất lượng ảnh lòng bàn tay và phân tích Thủ Ấn dựa trên ảnh quan sát được.'
          : 'Người dùng chọn phân tích Thủ Ấn theo các đặc điểm tự quan sát trên tay của mình.'
      } ${traitDescription}. Trả về đúng JSON yêu cầu bằng tiếng Việt.`,
    });

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: systemInstruction,
      input: contentBlocks,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isAcceptable: { type: 'boolean' },
            rejectionReason: { type: 'string' },
            qualityNote: { type: 'string' },
            linesObservation: {
              type: 'object',
              properties: {
                sinhDao: { type: 'string' },
                triDao: { type: 'string' },
                tamDao: { type: 'string' },
                dinhMenh: { type: 'string' },
              },
              required: ['sinhDao', 'triDao', 'tamDao', 'dinhMenh'],
            },
            thatGoAnalysis: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  mountName: { type: 'string' },
                  prominence: { type: 'string' },
                  meaning: { type: 'string' },
                },
                required: ['mountName', 'prominence', 'meaning'],
              },
            },
            otherFeatures: {
              type: 'array',
              items: { type: 'string' },
            },
            lifeStages: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  stageName: {
                    type: 'string',
                    enum: ['Tiền vận', 'Trung vận', 'Hậu vận'],
                  },
                  ageRangeNote: { type: 'string' },
                  summary: { type: 'string' },
                  positive: { type: 'string' },
                  limitation: { type: 'string' },
                  advice: { type: 'string' },
                },
                required: ['stageName', 'ageRangeNote', 'summary', 'positive', 'limitation', 'advice'],
              },
            },
            overallAdvice: { type: 'string' },
          },
          required: [
            'isAcceptable',
            'qualityNote',
            'linesObservation',
            'thatGoAnalysis',
            'otherFeatures',
            'lifeStages',
            'overallAdvice',
          ],
        },
      },
    });

    const parsed = parseJsonOutput(interaction.output_text);
    return res.json(parsed);
  } catch (err) {
    return handleAiError(res, err);
  }
});

// 3. Phân tích Diện Ấn (Khuôn mặt)
app.post('/api/analyze/dien-an', async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!imageBase64) {
      return res.status(400).json({ error: 'Thiếu dữ liệu ảnh khuôn mặt.' });
    }

    const ai = createAiClient();
    const systemInstruction = `Bạn là học giả nghiên cứu Diện Ấn (Nhân tướng học văn hóa Á Đông) tại Minh Tướng Quán.
NGUYÊN TẮC TRUNG THỰC:
1. Kiểm tra kỹ ảnh đầu vào: phải có khuôn mặt người rõ nét, hướng tương đối chính diện, đủ sáng để quan sát Tam Đình (Thượng đình, Trung đình, Hạ đình) và Ngũ Quan (Tai, Mày, Mắt, Mũi, Miệng).
2. Nếu ảnh KHÔNG có khuôn mặt, hoặc bị che mặt, quá nghiêng, cắt xén mất trán/cằm, quá tối hoặc mờ nhòe -> đặt "isAcceptable": false và nêu rõ lý do tiếng Việt ở "rejectionReason" để người dùng chụp lại. Tuyệt đối không bịa kết quả.
3. Nếu đạt chuẩn ("isAcceptable": true):
   - Phân tích cân đối Tam Đình (Thượng đình, Trung đình, Hạ đình) và Ngũ Quan (Tai, Mày, Mắt, Mũi, Miệng).
   - Viết báo cáo 4 phần rõ ràng:
     + Tổng quan Tam Đình & Ngũ Quan
     + Tính cách (liệt kê điểm tích cực & điểm cần lưu ý)
     + Hướng phát triển & nghề nghiệp tham khảo
     + Vận hạn & lời khuyên cải thiện thực tế
   - BẮT BUỘC viết 100% tiếng Việt CÓ DẤU đầy đủ (tuyệt đối không viết tiếng Việt không dấu), trang nhã, mang tính tham khảo văn hóa & tự chiêm nghiệm, không đánh giá ngoại hình theo hướng phán xét, không chẩn đoán bệnh lý.`;

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: systemInstruction,
      input: [
        {
          type: 'image',
          mime_type: mimeType || 'image/jpeg',
          data: imageBase64,
        },
        {
          type: 'text',
          text: 'Hãy kiểm tra chất lượng ảnh chân dung chính diện và lập báo cáo phân tích Tam Đình, Ngũ Quan theo văn hóa Diện Ấn. Trả về đúng JSON yêu cầu bằng tiếng Việt có dấu đầy đủ.',
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isAcceptable: { type: 'boolean' },
            rejectionReason: { type: 'string' },
            qualityNote: { type: 'string' },
            tamDinh: {
              type: 'object',
              properties: {
                thuongDinh: { type: 'string' },
                trungDinh: { type: 'string' },
                haDinh: { type: 'string' },
                balanceNote: { type: 'string' },
              },
              required: ['thuongDinh', 'trungDinh', 'haDinh', 'balanceNote'],
            },
            nguQuan: {
              type: 'object',
              properties: {
                tai: { type: 'string' },
                may: { type: 'string' },
                mat: { type: 'string' },
                mui: { type: 'string' },
                mieng: { type: 'string' },
              },
              required: ['tai', 'may', 'mat', 'mui', 'mieng'],
            },
            report: {
              type: 'object',
              properties: {
                overview: { type: 'string' },
                personalityPositive: { type: 'array', items: { type: 'string' } },
                personalityCaution: { type: 'array', items: { type: 'string' } },
                careerAndDevelopment: { type: 'string' },
                fortuneAndAdvice: { type: 'string' },
              },
              required: [
                'overview',
                'personalityPositive',
                'personalityCaution',
                'careerAndDevelopment',
                'fortuneAndAdvice',
              ],
            },
          },
          required: ['isAcceptable', 'qualityNote', 'tamDinh', 'nguQuan', 'report'],
        },
      },
    });

    const parsed = parseJsonOutput(interaction.output_text);
    return res.json(parsed);
  } catch (err) {
    return handleAiError(res, err);
  }
});

// 4. Trợ lý AI Minh Luận (Hội thoại nhiều lượt có ngữ cảnh phân tích)
app.post('/api/minh-luan/chat', async (req, res) => {
  try {
    const { message, history, contextSummary } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      contextSummary?: string;
    };

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Vui lòng nhập nội dung câu hỏi cho Minh Luận.' });
    }

    const ai = createAiClient();
    const systemInstruction = `Bạn là Minh Luận — trợ lý AI am hiểu văn hóa và học thuật phương Đông của ứng dụng MINH TƯỚNG QUÁN, chuyên giải đáp về ba mảng: Hoa Ấn (Vân tay), Thủ Ấn (Chỉ tay) và Diện Ấn (Khuôn mặt).

QUY TẮC BẮT BUỘC:
1. Ngôn ngữ: 100% tiếng Việt tự nhiên, nhã nhặn, mạch lạc, trình bày bằng Markdown rõ ràng (tiêu đề nhỏ, gạch đầu dòng khi cần).
2. Bám sát ngữ cảnh thực tế của người dùng dưới đây:
${contextSummary || 'Người dùng chưa có kết quả quét Hoa Ấn, Thủ Ấn hoặc Diện Ấn nào trong phiên hiện tại.'}
3. Trung thực tuyệt đối:
   - Nếu người dùng hỏi về kết quả của chính họ ở một mảng mà họ CHƯA thực hiện phân tích (hoặc ảnh bị từ chối), hãy nói rõ là bạn chưa có dữ liệu của mảng đó và mời họ thực hiện quét/chọn đặc điểm ở mục tương ứng. KHÔNG BAO GIỜ tự bịa ra đặc điểm vân tay, chỉ tay hay khuôn mặt của họ.
   - Không chẩn đoán bệnh lý, không đưa ra lời khuyên y khoa, không phán xét trí thông minh hay khẳng định nhân tướng học là kết luận khoa học tuyệt đối.
   - Luôn giữ góc nhìn giáo dục, văn hóa truyền thống, chiêm nghiệm tích cực và gợi ý hành động thực tế để rèn luyện bản thân.`;

    const recentHistory = Array.isArray(history) ? history.slice(-10) : [];
    const transcript = recentHistory
      .map((turn) => `${turn.role === 'user' ? 'Người dùng' : 'Minh Luận'}: ${turn.content}`)
      .join('\n\n');

    const prompt = transcript
      ? `Lịch sử trò chuyện gần đây:\n${transcript}\n\nCâu hỏi mới của người dùng:\n${message.trim()}`
      : message.trim();

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: systemInstruction,
      input: prompt,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return res.status(500).json({ error: 'Minh Luận chưa thể tạo phản hồi. Vui lòng thử lại.' });
    }

    return res.json({ reply });
  } catch (err) {
    return handleAiError(res, err);
  }
});

async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Minh Tướng Quán đang vận hành tại http://0.0.0.0:${PORT}`);
  });
}

startServer();
