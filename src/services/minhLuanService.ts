import type {
  ChatMessage,
  DienAnResult,
  HoaAnResult,
  SessionContextSnapshot,
  ThuAnManualTraits,
  ThuAnResult,
} from '../types/analysis';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof payload?.error === 'string'
        ? payload.error
        : 'Không thể xử lý yêu cầu lúc này. Vui lòng thử lại.'
    );
  }
  return payload as T;
}

export async function analyzeHoaAn(params: {
  imageBase64: string;
  mimeType: string;
  qualitySummary: string;
  sourceType: 'upload' | 'camera' | 'sample';
  imagePreview: string;
}): Promise<HoaAnResult> {
  const raw = await postJson<Omit<HoaAnResult, 'id' | 'module' | 'createdAt' | 'sourceType' | 'imagePreview' | 'culturalInterpretation'> & {
    culturalInterpretation: Omit<HoaAnResult['culturalInterpretation'], 'disclaimerLabel'>;
  }>('/api/analyze/hoa-an', {
    imageBase64: params.imageBase64,
    mimeType: params.mimeType,
    qualitySummary: params.qualitySummary,
  });

  return {
    id: `hoa-an-${Date.now()}`,
    module: 'hoa-an',
    createdAt: new Date().toLocaleString('vi-VN'),
    sourceType: params.sourceType,
    imagePreview: params.imagePreview,
    isAcceptable: Boolean(raw.isAcceptable),
    rejectionReason: raw.rejectionReason,
    qualityNote: raw.qualityNote || params.qualitySummary,
    patternGroup: raw.patternGroup || 'Vân Móc',
    subtypeName: raw.subtypeName || 'Đang phân loại',
    structuralFeatures: raw.structuralFeatures || {
      ridgeFlow: '',
      coreCount: 0,
      deltaCount: 0,
      ridgeDensity: '',
      symmetry: '',
    },
    diagramPoints: raw.diagramPoints || { cores: [], deltas: [] },
    morphologicalExplanation: raw.morphologicalExplanation || '',
    culturalInterpretation: {
      disclaimerLabel: 'Luận giải tham khảo – mang tính giải trí',
      overview: raw.culturalInterpretation?.overview || '',
      strengths: raw.culturalInterpretation?.strengths || [],
      pointsToNote: raw.culturalInterpretation?.pointsToNote || [],
      advice: raw.culturalInterpretation?.advice || '',
    },
  };
}

export async function analyzeThuAn(params: {
  imageBase64?: string;
  mimeType?: string;
  manualTraits?: ThuAnManualTraits;
  sourceType: 'upload' | 'camera' | 'sample' | 'manual';
  imagePreview?: string;
}): Promise<ThuAnResult> {
  const raw = await postJson<Omit<ThuAnResult, 'id' | 'module' | 'createdAt' | 'sourceType' | 'imagePreview' | 'manualTraitsUsed' | 'disclaimerLabel'>>(
    '/api/analyze/thu-an',
    {
      imageBase64: params.imageBase64,
      mimeType: params.mimeType,
      manualTraits: params.manualTraits,
    }
  );

  return {
    id: `thu-an-${Date.now()}`,
    module: 'thu-an',
    createdAt: new Date().toLocaleString('vi-VN'),
    sourceType: params.sourceType,
    imagePreview: params.imagePreview,
    isAcceptable: Boolean(raw.isAcceptable),
    rejectionReason: raw.rejectionReason,
    qualityNote: raw.qualityNote || '',
    manualTraitsUsed: params.manualTraits,
    linesObservation: raw.linesObservation || {
      sinhDao: '',
      triDao: '',
      tamDao: '',
      dinhMenh: '',
    },
    thatGoAnalysis: raw.thatGoAnalysis || [],
    otherFeatures: raw.otherFeatures || [],
    lifeStages: raw.lifeStages || [],
    overallAdvice: raw.overallAdvice || '',
    disclaimerLabel: 'Luận giải văn hóa truyền thống – mang tính tham khảo và tự chiêm nghiệm',
  };
}

export async function analyzeDienAn(params: {
  imageBase64: string;
  mimeType: string;
  sourceType: 'upload' | 'camera' | 'sample';
  imagePreview: string;
}): Promise<DienAnResult> {
  const raw = await postJson<Omit<DienAnResult, 'id' | 'module' | 'createdAt' | 'sourceType' | 'imagePreview' | 'disclaimerLabel'>>(
    '/api/analyze/dien-an',
    {
      imageBase64: params.imageBase64,
      mimeType: params.mimeType,
    }
  );

  return {
    id: `dien-an-${Date.now()}`,
    module: 'dien-an',
    createdAt: new Date().toLocaleString('vi-VN'),
    sourceType: params.sourceType,
    imagePreview: params.imagePreview,
    isAcceptable: Boolean(raw.isAcceptable),
    rejectionReason: raw.rejectionReason,
    qualityNote: raw.qualityNote || '',
    tamDinh: raw.tamDinh || {
      thuongDinh: '',
      trungDinh: '',
      haDinh: '',
      balanceNote: '',
    },
    nguQuan: raw.nguQuan || {
      tai: '',
      may: '',
      mat: '',
      mui: '',
      mieng: '',
    },
    report: raw.report || {
      overview: '',
      personalityPositive: [],
      personalityCaution: [],
      careerAndDevelopment: '',
      fortuneAndAdvice: '',
    },
    disclaimerLabel: 'Luận giải văn hóa nhân tướng học – mang tính tham khảo và giải trí',
  };
}

export function buildContextSummary(snapshot: SessionContextSnapshot): string {
  const parts: string[] = [];

  if (snapshot.hoaAn && snapshot.hoaAn.isAcceptable) {
    const h = snapshot.hoaAn;
    parts.push(
      `[KẾT QUẢ HOA ẤN (VÂN TAY) GẦN NHẤT - ${h.createdAt}]
- Nhóm vân: ${h.patternGroup} (${h.subtypeName})
- Đặc điểm cấu trúc: Số tâm = ${h.structuralFeatures.coreCount}, Số giao điểm = ${h.structuralFeatures.deltaCount}, Hướng đường vân: ${h.structuralFeatures.ridgeFlow}, Mật độ: ${h.structuralFeatures.ridgeDensity}
- Quan sát hình thái: ${h.morphologicalExplanation}
- Luận giải tham khảo: ${h.culturalInterpretation.overview} | Điểm mạnh: ${h.culturalInterpretation.strengths.join('; ')} | Gợi ý: ${h.culturalInterpretation.advice}`
    );
  } else {
    parts.push('[HOA ẤN (VÂN TAY)]: Chưa có dữ liệu hợp lệ trong phiên.');
  }

  if (snapshot.thuAn && snapshot.thuAn.isAcceptable) {
    const t = snapshot.thuAn;
    parts.push(
      `[KẾT QUẢ THỦ ẤN (CHỈ TAY) GẦN NHẤT - ${t.createdAt}]
- Sinh đạo: ${t.linesObservation.sinhDao}
- Trí đạo: ${t.linesObservation.triDao}
- Tâm đạo: ${t.linesObservation.tamDao}
- Định mệnh: ${t.linesObservation.dinhMenh}
- Thất Gò nổi bật: ${t.thatGoAnalysis.map((g) => `${g.mountName} (${g.prominence})`).join(', ')}
- Vận trình: ${t.lifeStages.map((s) => `${s.stageName}: ${s.summary}`).join(' | ')}
- Lời khuyên chung: ${t.overallAdvice}`
    );
  } else {
    parts.push('[THỦ ẤN (CHỈ TAY)]: Chưa có dữ liệu hợp lệ trong phiên.');
  }

  if (snapshot.dienAn && snapshot.dienAn.isAcceptable) {
    const d = snapshot.dienAn;
    parts.push(
      `[KẾT QUẢ DIỆN ẤN (KHUÔN MẶT) GẦN NHẤT - ${d.createdAt}]
- Tam Đình: Thượng đình (${d.tamDinh.thuongDinh}); Trung đình (${d.tamDinh.trungDinh}); Hạ đình (${d.tamDinh.haDinh}); Cân đối: ${d.tamDinh.balanceNote}
- Ngũ Quan: Tai (${d.nguQuan.tai}); Mày (${d.nguQuan.may}); Mắt (${d.nguQuan.mat}); Mũi (${d.nguQuan.mui}); Miệng (${d.nguQuan.mieng})
- Tổng quan: ${d.report.overview}
- Định hướng & lời khuyên: ${d.report.careerAndDevelopment} | ${d.report.fortuneAndAdvice}`
    );
  } else {
    parts.push('[DIỆN ẤN (KHUÔN MẶT)]: Chưa có dữ liệu hợp lệ trong phiên.');
  }

  return parts.join('\n\n');
}

export async function askMinhLuan(params: {
  message: string;
  history: ChatMessage[];
  contextSnapshot: SessionContextSnapshot;
}): Promise<string> {
  const contextSummary = buildContextSummary(params.contextSnapshot);
  const cleanHistory = params.history
    .filter((m) => !m.isError)
    .map((m) => ({ role: m.role, content: m.content }));

  const data = await postJson<{ reply: string }>('/api/minh-luan/chat', {
    message: params.message,
    history: cleanHistory,
    contextSummary,
  });

  return data.reply;
}
