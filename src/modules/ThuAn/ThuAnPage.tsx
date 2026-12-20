import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckSquare,
  Hand,
  ImagePlus,
  MessageCircle,
  ScanLine,
  Trash2,
} from 'lucide-react';
import type { ImageQualityReport, ThuAnManualTraits, ThuAnResult } from '../../types/analysis';
import {
  assessImageQuality,
  fileToDataUrl,
  prepareImageForApi,
  urlToDataUrl,
  validateUploadFile,
} from '../../services/imageQualityService';
import { analyzeThuAn } from '../../services/minhLuanService';
import { CameraCaptureModal } from '../../components/CameraCaptureModal';
import { DisclaimerBanner } from '../../components/DisclaimerBanner';

interface ThuAnPageProps {
  result: ThuAnResult | null;
  onResultChange: (res: ThuAnResult | null) => void;
  onAskMinhLuan: (prompt?: string) => void;
}

const SAMPLE_PALM_URL = '/src/assets/images/sample_thu_an_chi_tay_1797506182804.jpg';

const PALM_MAP_POINTS = [
  {
    id: 'sinh-dao',
    name: 'Đường Sinh Đạo',
    position: 'Vòng cung ôm quanh Gò Kim Tinh từ kẽ ngón trỏ – cái xuống cổ tay.',
    meaning: 'Biểu trưng cho sức bền thể chất, khả năng phục hồi và nhịp sinh hoạt ổn định.',
  },
  {
    id: 'tri-dao',
    name: 'Đường Trí Đạo',
    position: 'Chạy ngang qua giữa lòng bàn tay hướng về cạnh ngoài (Gò Thái Âm).',
    meaning: 'Thể hiện phong cách suy nghĩ (thực tế hay sáng tạo), độ tập trung và xử lý vấn đề.',
  },
  {
    id: 'tam-dao',
    name: 'Đường Tâm Đạo',
    position: 'Nằm phía trên cùng dưới gốc bốn ngón, chạy từ rìa ngón út vào trong.',
    meaning: 'Phản ánh đời sống tình cảm, cách thể hiện cảm xúc và độ gắn bó với người thân.',
  },
  {
    id: 'dinh-menh',
    name: 'Đường Định Mệnh',
    position: 'Trục thẳng đứng từ vùng cổ tay hướng lên gốc ngón giữa.',
    meaning: 'Tham chiếu định hướng công việc, sự kiên định trước biến chuyển cuộc sống.',
  },
  {
    id: 'go-moc',
    name: 'Gò Mộc Tinh (Dưới ngón trỏ)',
    position: 'Phần đệm nổi ngay dưới gốc ngón trỏ.',
    meaning: 'Gắn với tinh thần cầu tiến, khát vọng lãnh đạo và lòng tự trọng.',
  },
  {
    id: 'go-tho',
    name: 'Gò Thổ Tinh (Dưới ngón giữa)',
    position: 'Vùng đệm dưới gốc ngón giữa.',
    meaning: 'Đại diện cho sự thận trọng, tinh thần trách nhiệm và chiều sâu suy tư.',
  },
  {
    id: 'go-thai-duong',
    name: 'Gò Thái Dương (Dưới ngón áp út)',
    position: 'Vùng đệm dưới gốc ngón đeo nhẫn.',
    meaning: 'Liên hệ với óc thẩm mỹ, năng khiếu nghệ thuật và sức hút giao tiếp.',
  },
  {
    id: 'go-thuy-tinh',
    name: 'Gò Thủy Tinh (Dưới ngón út)',
    position: 'Vùng đệm dưới gốc ngón út.',
    meaning: 'Biểu trưng cho khả năng diễn đạt, linh hoạt thương thuyết và tư duy ứng biến.',
  },
  {
    id: 'go-kim-tinh',
    name: 'Gò Kim Tinh (Gốc ngón cái)',
    position: 'Vùng cơ lớn được Đường Sinh Đạo bao bọc.',
    meaning: 'Tượng trưng cho sinh lực, sự ấm áp, lòng trắc ẩn và tình cảm gia đình.',
  },
  {
    id: 'go-thai-am',
    name: 'Gò Thái Âm (Cạnh ngoài dưới)',
    position: 'Phần rìa lòng bàn tay phía đối diện ngón cái, gần cổ tay.',
    meaning: 'Gắn với trí tưởng tượng, trực giác, khả năng cảm thụ và sở thích dịch chuyển.',
  },
  {
    id: 'go-hoa-tinh',
    name: 'Gò Hỏa Tinh (Trung tâm & hai bên)',
    position: 'Gồm Hỏa Tinh Dương (dưới ngón cái/trỏ), Hỏa Tinh Âm (dưới ngón út) và Bình Nguyên Hỏa Tinh.',
    meaning: 'Biểu trưng cho lòng can đảm, khả năng tự chủ và sức chịu áp lực trong thử thách.',
  },
];

const DEFAULT_MANUAL_TRAITS: ThuAnManualTraits = {
  sinhDao: 'Rõ nét, vòng cung rộng và liền mạch',
  triDao: 'Chạy ngang hơi dốc nhẹ về Gò Thái Âm',
  tamDao: 'Uốn cong hướng về khoảng giữa ngón trỏ và ngón giữa',
  dinhMenh: 'Rõ ở phần giữa lòng bàn tay hướng lên ngón giữa',
  dominantMount: 'Gò Kim Tinh và Gò Mộc Tinh đầy đặn',
  palmShape: 'Lòng bàn tay cân đối, các ngón thon vừa',
  extraNotes: '',
};

export function ThuAnPage({ result, onResultChange, onAskMinhLuan }: ThuAnPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [inputMode, setInputMode] = useState<'image' | 'manual'>('image');
  const [preview, setPreview] = useState<string | null>(result?.imagePreview ?? null);
  const [sourceType, setSourceType] = useState<'upload' | 'camera' | 'sample' | 'manual'>(
    result?.sourceType ?? 'upload'
  );
  const [qualityReport, setQualityReport] = useState<ImageQualityReport | null>(null);
  const [manualTraits, setManualTraits] = useState<ThuAnManualTraits>(DEFAULT_MANUAL_TRAITS);
  const [includeManualWithImage, setIncludeManualWithImage] = useState(false);
  const [selectedMapPoint, setSelectedMapPoint] = useState<string>('sinh-dao');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeMapPoint =
    PALM_MAP_POINTS.find((p) => p.id === selectedMapPoint) ?? PALM_MAP_POINTS[0];

  const handleSetImage = async (dataUrl: string, src: 'upload' | 'camera' | 'sample') => {
    setErrorMsg(null);
    setPreview(dataUrl);
    setSourceType(src);
    setInputMode('image');
    onResultChange(null);

    try {
      const report = await assessImageQuality(dataUrl, 'thu-an');
      setQualityReport(report);
    } catch {
      setQualityReport(null);
      setErrorMsg('Không thể kiểm tra chất lượng ảnh bàn tay.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validation = validateUploadFile(file);
    if (!validation.ok) {
      setErrorMsg(validation.error || 'Định dạng tệp không hợp lệ.');
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      await handleSetImage(dataUrl, 'upload');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi đọc ảnh.');
    }
  };

  const handleUseSample = async () => {
    setErrorMsg(null);
    try {
      const { dataUrl } = await urlToDataUrl(SAMPLE_PALM_URL);
      await handleSetImage(dataUrl, 'sample');
    } catch {
      setErrorMsg('Không thể tải ảnh bàn tay mẫu.');
    }
  };

  const handleAnalyze = async () => {
    setErrorMsg(null);

    if (inputMode === 'image') {
      if (!preview) {
        setErrorMsg('Vui lòng chụp, tải ảnh lòng bàn tay hoặc chuyển sang chọn đặc điểm thủ công.');
        return;
      }
      const q = qualityReport || (await assessImageQuality(preview, 'thu-an'));
      setQualityReport(q);
      if (q.width < 120 || q.height < 120) {
        setErrorMsg(
          'Độ phân giải ảnh quá nhỏ (dưới 120 × 120 px). Vui lòng chụp lại ở nơi đủ sáng hơn.'
        );
        return;
      }

      setIsScanning(true);
      try {
        const prepared = await prepareImageForApi(preview, false);
        const res = await analyzeThuAn({
          imageBase64: prepared.base64,
          mimeType: prepared.mimeType,
          manualTraits: includeManualWithImage ? manualTraits : undefined,
          sourceType: sourceType === 'manual' ? 'upload' : sourceType,
          imagePreview: preview,
        });
        onResultChange(res);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Lỗi phân tích Thủ Ấn.');
      } finally {
        setIsScanning(false);
      }
    } else {
      setIsScanning(true);
      try {
        const res = await analyzeThuAn({
          manualTraits,
          sourceType: 'manual',
        });
        onResultChange(res);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Lỗi luận giải Thủ Ấn thủ công.');
      } finally {
        setIsScanning(false);
      }
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#D9CBB8]">
        <div>
          <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
            Phân hệ Thủ Ấn
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#30251F] mt-1">
            Phân tích chỉ tay, Thất Gò &amp; vận trình ba giai đoạn
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#FFFFFF] border border-[#D9CBB8] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setInputMode('image')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              inputMode === 'image'
                ? 'bg-[#30251F] text-[#F3EEE5]'
                : 'text-[#49372C] hover:text-[#30251F]'
            }`}
          >
            Phân tích từ ảnh
          </button>
          <button
            type="button"
            onClick={() => setInputMode('manual')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              inputMode === 'manual'
                ? 'bg-[#30251F] text-[#F3EEE5]'
                : 'text-[#49372C] hover:text-[#30251F]'
            }`}
          >
            Chọn đặc điểm thủ công
          </button>
        </div>
      </header>

      {/* Bản đồ chỉ tay tương tác */}
      <section className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-7">
        <div className="pb-4 border-b border-[#D9CBB8]">
          <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
            Bản đồ Thủ Ấn tương tác
          </p>
          <h2 className="text-2xl font-semibold text-[#30251F] mt-1">
            Nhấn vào từng đường chỉ hoặc gò bàn tay để xem vị trí và ý nghĩa
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-center">
          <div className="lg:col-span-5 bg-[#F3EEE5]/70 border border-[#D9CBB8] rounded-xl p-5 flex justify-center">
            <svg viewBox="0 0 280 320" className="w-64 h-72 select-none" aria-label="Bản đồ chỉ tay tương tác">
              <path
                d="M95,290 L88,225 C68,205 45,172 34,152 C27,139 40,127 52,137 L78,162 L76,82 C76,68 95,68 96,82 L100,136 L108,52 C109,37 130,37 130,52 L132,132 L144,44 C145,29 166,29 166,45 L164,134 L179,66 C181,52 201,55 199,70 L187,148 L208,108 C215,96 231,105 224,119 L198,195 L186,290 Z"
                fill="#FFFFFF"
                stroke="#D9CBB8"
                strokeWidth="2"
              />
              {/* 7 Gò */}
              {[
                { id: 'go-moc', cx: 98, cy: 142, r: 10, label: 'Mộc' },
                { id: 'go-tho', cx: 124, cy: 136, r: 10, label: 'Thổ' },
                { id: 'go-thai-duong', cx: 152, cy: 138, r: 10, label: 'Dương' },
                { id: 'go-thuy-tinh', cx: 178, cy: 148, r: 9, label: 'Thủy' },
                { id: 'go-kim-tinh', cx: 92, cy: 230, r: 20, label: 'Kim Tinh' },
                { id: 'go-thai-am', cx: 176, cy: 236, r: 16, label: 'Thái Âm' },
                { id: 'go-hoa-tinh', cx: 138, cy: 206, r: 13, label: 'Hỏa Tinh' },
              ].map((m) => (
                <g
                  key={m.id}
                  onClick={() => setSelectedMapPoint(m.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={m.cx}
                    cy={m.cy}
                    r={m.r}
                    fill={selectedMapPoint === m.id ? '#B58A4B44' : '#F3EEE5'}
                    stroke={selectedMapPoint === m.id ? '#155B52' : '#D9CBB8'}
                    strokeWidth={selectedMapPoint === m.id ? '2' : '1'}
                  />
                  <text
                    x={m.cx}
                    y={m.cy + 3}
                    textAnchor="middle"
                    className="text-[7.5px] fill-[#30251F] font-medium pointer-events-none"
                  >
                    {m.label}
                  </text>
                </g>
              ))}

              {/* Đường chỉ chính */}
              <path
                d="M92,165 C124,185 130,225 118,272"
                fill="none"
                stroke={selectedMapPoint === 'sinh-dao' ? '#155B52' : '#B58A4B'}
                strokeWidth={selectedMapPoint === 'sinh-dao' ? '5' : '3'}
                strokeLinecap="round"
                onClick={() => setSelectedMapPoint('sinh-dao')}
                className="cursor-pointer"
              />
              <path
                d="M93,164 C132,170 162,186 188,205"
                fill="none"
                stroke={selectedMapPoint === 'tri-dao' ? '#155B52' : '#49372C'}
                strokeWidth={selectedMapPoint === 'tri-dao' ? '5' : '3'}
                strokeLinecap="round"
                onClick={() => setSelectedMapPoint('tri-dao')}
                className="cursor-pointer"
              />
              <path
                d="M196,154 C166,152 135,146 105,134"
                fill="none"
                stroke={selectedMapPoint === 'tam-dao' ? '#155B52' : '#8A4F3D'}
                strokeWidth={selectedMapPoint === 'tam-dao' ? '5' : '3'}
                strokeLinecap="round"
                onClick={() => setSelectedMapPoint('tam-dao')}
                className="cursor-pointer"
              />
              <path
                d="M144,274 C143,230 144,184 147,140"
                fill="none"
                stroke={selectedMapPoint === 'dinh-menh' ? '#155B52' : '#7A6B60'}
                strokeWidth={selectedMapPoint === 'dinh-menh' ? '4.5' : '2.4'}
                strokeDasharray="6 4"
                strokeLinecap="round"
                onClick={() => setSelectedMapPoint('dinh-menh')}
                className="cursor-pointer"
              />
            </svg>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap gap-2">
              {PALM_MAP_POINTS.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setSelectedMapPoint(pt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    selectedMapPoint === pt.id
                      ? 'bg-[#155B52] border-[#155B52] text-[#FFFFFF]'
                      : 'bg-[#F3EEE5] border-[#D9CBB8] text-[#30251F] hover:border-[#B58A4B]'
                  }`}
                >
                  {pt.name}
                </button>
              ))}
            </div>

            <div className="border border-[#D9CBB8] rounded-xl p-5 bg-[#F3EEE5]/50 space-y-2.5">
              <h3 className="text-2xl font-semibold text-[#30251F]">{activeMapPoint.name}</h3>
              <p className="text-sm text-[#30251F]">
                <span className="font-semibold text-[#155B52]">Vị trí giải phẫu: </span>
                {activeMapPoint.position}
              </p>
              <p className="text-sm text-[#49372C]">
                <span className="font-semibold text-[#B58A4B]">Ý nghĩa văn hóa: </span>
                {activeMapPoint.meaning}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Khu vực nhập liệu & Kết quả phân tích */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
            onChange={handleFileUpload}
            className="hidden"
          />

          {inputMode === 'image' ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-[#30251F]">Ảnh lòng bàn tay</h2>
                <span className="text-xs text-[#49372C]">Chụp thẳng · Đủ sáng</span>
              </div>

              {!preview ? (
                <div className="border border-dashed border-[#B58A4B] rounded-xl bg-[#F3EEE5]/50 p-7 text-center space-y-4">
                  <Hand className="w-10 h-10 text-[#B58A4B] mx-auto" />
                  <p className="text-sm text-[#30251F]">
                    Chụp trực tiếp hoặc tải ảnh lòng bàn tay mở phẳng để phân tích các đường chỉ và
                    Thất Gò.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCameraOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] transition-colors cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Mở máy ảnh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#30251F] text-xs font-medium text-[#F3EEE5] hover:bg-[#49372C] transition-colors cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Tải ảnh lên</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleUseSample}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#30251F] hover:border-[#B58A4B] transition-colors cursor-pointer"
                    >
                      <span>Dùng ảnh mẫu</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#30251F] border border-[#D9CBB8]">
                    <img
                      src={preview}
                      alt="Ảnh lòng bàn tay"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {isScanning && (
                      <div className="absolute inset-0 bg-[#30251F]/35 pointer-events-none overflow-hidden">
                        <div className="scan-beam w-full h-16 bg-gradient-to-b from-transparent via-[#B58A4B]/55 to-transparent border-b-2 border-[#B58A4B]" />
                      </div>
                    )}
                  </div>

                  {qualityReport && (
                    <div
                      className={`rounded-lg border p-3 text-xs ${
                        qualityReport.isAcceptable
                          ? 'border-[#155B52]/35 bg-[#155B52]/5 text-[#155B52]'
                          : 'border-[#B58A4B] bg-[#B58A4B]/10 text-[#30251F]'
                      }`}
                    >
                      {qualityReport.summary}
                    </div>
                  )}

                  <label className="flex items-center gap-2 text-xs text-[#30251F] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeManualWithImage}
                      onChange={(e) => setIncludeManualWithImage(e.target.checked)}
                      className="accent-[#155B52] w-4 h-4"
                    />
                    <span>Bổ sung thêm mô tả đặc điểm thủ công</span>
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCameraOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D9CBB8] bg-[#F3EEE5] text-xs font-medium text-[#30251F] cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Chụp lại</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D9CBB8] bg-[#F3EEE5] text-xs font-medium text-[#30251F] cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Đổi ảnh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreview(null);
                        setQualityReport(null);
                        setErrorMsg(null);
                        onResultChange(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#49372C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa ảnh</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : null}

          {(inputMode === 'manual' || includeManualWithImage) && (
            <div className="space-y-3 pt-2 border-t border-[#D9CBB8]">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#155B52]" />
                <h3 className="text-lg font-semibold text-[#30251F]">Chọn đặc điểm Thủ Ấn</h3>
              </div>

              {(
                [
                  {
                    key: 'sinhDao',
                    label: 'Đường Sinh Đạo',
                    options: [
                      'Rõ nét, vòng cung rộng và liền mạch',
                      'Mảnh, ôm sát Gò Kim Tinh',
                      'Có đoạn đứt quãng hoặc nhánh rẽ nhẹ',
                    ],
                  },
                  {
                    key: 'triDao',
                    label: 'Đường Trí Đạo',
                    options: [
                      'Chạy ngang hơi dốc nhẹ về Gò Thái Âm',
                      'Thẳng và dài, tách rõ khỏi Sinh đạo',
                      'Ngắn gọn, đậm nét hoặc giao với Sinh đạo ở đầu',
                    ],
                  },
                  {
                    key: 'tamDao',
                    label: 'Đường Tâm Đạo',
                    options: [
                      'Uốn cong hướng về khoảng giữa ngón trỏ và ngón giữa',
                      'Thẳng ngang dưới gốc các ngón tay',
                      'Nhiều nhánh nhỏ dạng lông vũ ở đầu hoặc cuối đường',
                    ],
                  },
                  {
                    key: 'dinhMenh',
                    label: 'Đường Định Mệnh',
                    options: [
                      'Rõ ở phần giữa lòng bàn tay hướng lên ngón giữa',
                      'Xuất phát từ Gò Thái Âm hướng lên',
                      'Mờ hoặc không thể hiện rõ đường dọc',
                    ],
                  },
                  {
                    key: 'dominantMount',
                    label: 'Nhóm Gò nổi bật nhất',
                    options: [
                      'Gò Kim Tinh và Gò Mộc Tinh đầy đặn',
                      'Gò Thái Dương và Gò Thủy Tinh nổi rõ',
                      'Gò Thái Âm và Gò Thổ Tinh cân đối',
                    ],
                  },
                ] as const
              ).map((field) => (
                <label key={field.key} className="block space-y-1">
                  <span className="text-xs font-medium text-[#49372C]">{field.label}</span>
                  <select
                    value={manualTraits[field.key]}
                    onChange={(e) =>
                      setManualTraits((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs bg-[#F3EEE5] border border-[#D9CBB8] rounded-lg text-[#30251F] focus:outline-none focus:border-[#B58A4B]"
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
              ))}

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#49372C]">Ghi chú thêm (nếu có)</span>
                <input
                  type="text"
                  value={manualTraits.extraNotes || ''}
                  onChange={(e) =>
                    setManualTraits((prev) => ({ ...prev, extraNotes: e.target.value }))
                  }
                  placeholder="Ví dụ: Có đường vân chữ M, bàn tay ấm..."
                  className="w-full px-3 py-2 text-xs bg-[#F3EEE5] border border-[#D9CBB8] rounded-lg text-[#30251F] focus:outline-none focus:border-[#B58A4B]"
                />
              </label>
            </div>
          )}

          <button
            type="button"
            disabled={isScanning || (inputMode === 'image' && !preview)}
            onClick={handleAnalyze}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#30251F] text-sm font-medium text-[#F3EEE5] hover:bg-[#49372C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ScanLine className="w-4 h-4" />
            <span>{isScanning ? 'Đang luận giải Thủ Ấn...' : 'Phân tích Thủ Ấn'}</span>
          </button>

          {errorMsg && (
            <div className="rounded-lg border border-[#8A3B2C]/40 bg-[#8A3B2C]/10 p-3.5 flex items-start gap-2.5 text-xs text-[#30251F]">
              <AlertTriangle className="w-4 h-4 text-[#8A3B2C] shrink-0 mt-0.5" />
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}
        </div>

        {/* Cột phải: Kết quả Thủ Ấn */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-7">
          {!result ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-2xl text-[#30251F]">
                Chưa có kết quả phân tích Thủ Ấn
              </p>
              <p className="text-sm text-[#49372C] max-w-md mx-auto leading-relaxed">
                Bạn có thể chụp ảnh lòng bàn tay, dùng ảnh mẫu hoặc chọn trực tiếp các đặc điểm thủ
                công để xem phân tích Sinh đạo, Trí đạo, Tâm đạo, Định mệnh, Thất Gò và ba giai
                đoạn Tiền – Trung – Hậu vận.
              </p>
            </div>
          ) : !result.isAcceptable ? (
            <div className="border border-[#B58A4B] bg-[#F3EEE5]/60 rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#8A3B2C]">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-xl font-semibold text-[#30251F]">
                  Ảnh lòng bàn tay chưa đạt chuẩn quan sát
                </h3>
              </div>
              <p className="text-sm text-[#30251F] leading-relaxed">
                {result.rejectionReason ||
                  'Các đường chỉ chính trên bàn tay chưa đủ rõ nét. Hãy mở phẳng tay dưới ánh sáng đều và chụp lại.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Chụp lại bàn tay</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#30251F] cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Chọn ảnh khác</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D9CBB8]">
                <div>
                  <div className="text-xs text-[#49372C] flex items-center gap-2">
                    <span>{result.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#155B52] font-medium">{result.disclaimerLabel}</span>
                  </div>
                  <h2 className="text-3xl font-semibold text-[#30251F] mt-1">
                    Báo cáo phân tích Thủ Ấn
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskMinhLuan(
                      'Hãy giải đáp kỹ hơn về sự kết hợp giữa Sinh đạo, Trí đạo, Tâm đạo và Thất Gò trong kết quả Thủ Ấn vừa rồi của tôi.'
                    )
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] transition-colors cursor-pointer self-start whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Hỏi Minh Luận</span>
                </button>
              </div>

              {/* 4 đường chính */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { title: 'Sinh đạo', body: result.linesObservation.sinhDao },
                  { title: 'Trí đạo', body: result.linesObservation.triDao },
                  { title: 'Tâm đạo', body: result.linesObservation.tamDao },
                  { title: 'Định mệnh', body: result.linesObservation.dinhMenh },
                ].map((line) => (
                  <div
                    key={line.title}
                    className="border border-[#D9CBB8] rounded-xl p-4 bg-[#F3EEE5]/45 space-y-1.5"
                  >
                    <h3 className="text-lg font-semibold text-[#30251F]">{line.title}</h3>
                    <p className="text-sm text-[#49372C] leading-relaxed">{line.body}</p>
                  </div>
                ))}
              </div>

              {/* Thất Gò */}
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-[#30251F]">
                  Quan sát hệ thống Thất Gò
                </h3>
                <div className="divide-y divide-[#D9CBB8] border border-[#D9CBB8] rounded-xl px-4">
                  {result.thatGoAnalysis.map((go, idx) => (
                    <div key={idx} className="py-3 text-sm space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#30251F]">{go.mountName}</span>
                        <span className="text-xs font-medium text-[#155B52]">{go.prominence}</span>
                      </div>
                      <p className="text-[#49372C]">{go.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Đặc điểm khác */}
              {result.otherFeatures.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-[#30251F]">Đặc điểm phụ nổi bật</h3>
                  <ul className="list-disc pl-5 text-sm text-[#49372C] space-y-1">
                    {result.otherFeatures.map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Luận giải 3 vận */}
              <div className="space-y-4 pt-2 border-t border-[#D9CBB8]">
                <h3 className="text-2xl font-semibold text-[#30251F]">
                  Luận giải tham khảo theo Tiền vận · Trung vận · Hậu vận
                </h3>
                <div className="space-y-4">
                  {result.lifeStages.map((stage, idx) => (
                    <div
                      key={idx}
                      className="border border-[#D9CBB8] rounded-xl p-5 bg-[#F3EEE5]/50 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xl font-semibold text-[#30251F]">{stage.stageName}</h4>
                        <span className="text-xs text-[#B58A4B] font-medium">
                          {stage.ageRangeNote}
                        </span>
                      </div>
                      <p className="text-sm text-[#30251F] leading-relaxed">{stage.summary}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2 border-t border-[#D9CBB8]">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#155B52] mb-1">
                            Mặt tích cực
                          </p>
                          <p className="text-[#30251F]">{stage.positive}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#B58A4B] mb-1">
                            Điểm hạn chế cần lưu ý
                          </p>
                          <p className="text-[#49372C]">{stage.limitation}</p>
                        </div>
                      </div>
                      <p className="text-sm text-[#30251F]">
                        <span className="font-semibold">Lời khuyên cải thiện: </span>
                        {stage.advice}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#D9CBB8] rounded-xl p-4 bg-[#155B52]/5 text-sm text-[#30251F]">
                <span className="font-semibold text-[#155B52]">Tổng kết &amp; Định hướng: </span>
                {result.overallAdvice}
              </div>
            </div>
          )}
        </div>
      </section>

      <DisclaimerBanner />

      <CameraCaptureModal
        isOpen={isCameraOpen}
        mode="thu-an"
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => handleSetImage(dataUrl, 'camera')}
      />
    </div>
  );
}
