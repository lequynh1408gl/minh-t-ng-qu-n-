import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Contrast,
  Eraser,
  Fingerprint,
  ImagePlus,
  MessageCircle,
  RefreshCw,
  ScanLine,
  Trash2,
} from 'lucide-react';
import type { HoaAnResult, ImageQualityReport } from '../../types/analysis';
import {
  assessImageQuality,
  enhanceImageContrast,
  fileToDataUrl,
  prepareImageForApi,
  urlToDataUrl,
  validateUploadFile,
} from '../../services/imageQualityService';
import { analyzeHoaAn } from '../../services/minhLuanService';
import { CameraCaptureModal } from '../../components/CameraCaptureModal';
import { DisclaimerBanner } from '../../components/DisclaimerBanner';

interface HoaAnPageProps {
  result: HoaAnResult | null;
  onResultChange: (res: HoaAnResult | null) => void;
  saveTempEnabled: boolean;
  onToggleSaveTemp: (val: boolean) => void;
  onClearSession: () => void;
  onAskMinhLuan: (prompt?: string) => void;
}

const SAMPLE_FINGERPRINT_URL = '/src/assets/images/sample_hoa_an_van_tay_1797506181490.jpg';

const PHOTO_STEPS = [
  {
    step: '01',
    title: 'Lau sạch đầu ngón tay',
    detail: 'Đảm bảo đầu ngón tay khô ráo, không dính bụi hay dầu mỡ làm bết đường vân.',
  },
  {
    step: '02',
    title: 'Ánh sáng tản đều',
    detail: 'Đặt tay dưới ánh sáng tự nhiên hoặc đèn bàn chiếu xiên nhẹ để đường vân nổi khối rõ ràng.',
  },
  {
    step: '03',
    title: 'Lấy nét cận cảnh',
    detail: 'Giữ máy ảnh cách ngón tay khoảng 10–15 cm, chạm vào tâm đầu ngón tay để khóa nét.',
  },
  {
    step: '04',
    title: 'Chụp chính diện vùng tâm',
    detail: 'Lấy trọn phần đốt ngón đầu tiên theo hướng thẳng đứng, tránh rung tay khi bấm chụp.',
  },
];

const PATTERN_LIBRARY = [
  {
    id: 'cung',
    name: 'Nhóm Vân Cung (Vòm)',
    subtypes: 'Vân Cung Đơn · Vân Cung Nhọn (Tented Arch)',
    structure: '0 tâm · 0 giao điểm (hoặc giao điểm giả tại trục giữa)',
    morphology:
      'Đường vân chảy thành từng lớp uốn lượn từ bên này sang bên kia như mái vòm hoặc hình lều nhỏ ở chính giữa, không tạo vòng tròn khép kín.',
    cultural:
      'Biểu trưng cho sự điềm tĩnh, nguyên tắc, ưa tính thực tế, làm việc có trình tự và đề cao sự an toàn vững bền.',
  },
  {
    id: 'moc',
    name: 'Nhóm Vân Móc (Nước)',
    subtypes: 'Vân Móc Thuận (Ulnar) · Vân Móc Ngược (Radial)',
    structure: '1 tâm · 1 giao điểm (delta)',
    morphology:
      'Các đường vân đi vào từ một cạnh ngón tay, uốn cong 180 độ quanh điểm tâm rồi quay trở lại đúng phía xuất phát, tạo hình chiếc móc hoặc giọt nước.',
    cultural:
      'Gắn với sự linh hoạt, khả năng hòa nhập, tinh thần đồng cảm, học hỏi nhanh qua quan sát và giao tiếp khéo léo.',
  },
  {
    id: 'xoay',
    name: 'Nhóm Vân Xoáy (Hoa tay)',
    subtypes: 'Vân Xoáy Tâm Tròn · Vân Xoáy Ốc · Vân Xoáy Kép · Vân Mắt Công',
    structure: '1–2 tâm · từ 2 giao điểm (delta) trở lên',
    morphology:
      'Các đường vân cuộn thành vòng tròn đồng tâm, hình xoắn ốc hoặc hai dòng xoáy ôm lấy nhau ở giữa, được chặn hai bên bởi ít nhất hai giao điểm.',
    cultural:
      'Đại diện cho tính tự chủ cao, tư duy độc lập, sự tập trung bền bỉ vào mục tiêu cá nhân và tinh thần cầu toàn.',
  },
];

export function HoaAnPage({
  result,
  onResultChange,
  saveTempEnabled,
  onToggleSaveTemp,
  onClearSession,
  onAskMinhLuan,
}: HoaAnPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(
    result?.imagePreview ?? null
  );
  const [enhancedPreview, setEnhancedPreview] = useState<string | null>(null);
  const [useContrast, setUseContrast] = useState(false);
  const [sourceType, setSourceType] = useState<'upload' | 'camera' | 'sample'>(
    result?.sourceType ?? 'upload'
  );
  const [qualityReport, setQualityReport] = useState<ImageQualityReport | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activePreview = useContrast && enhancedPreview ? enhancedPreview : originalPreview;

  const processNewImage = async (dataUrl: string, srcType: 'upload' | 'camera' | 'sample') => {
    setErrorMsg(null);
    setOriginalPreview(dataUrl);
    setEnhancedPreview(null);
    setUseContrast(false);
    setSourceType(srcType);
    onResultChange(null);

    try {
      const report = await assessImageQuality(dataUrl, 'hoa-an');
      setQualityReport(report);
    } catch {
      setQualityReport(null);
      setErrorMsg('Không thể kiểm tra chất lượng tệp ảnh này. Vui lòng thử ảnh khác.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validation = validateUploadFile(file);
    if (!validation.ok) {
      setErrorMsg(validation.error || 'Tệp ảnh không hợp lệ.');
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      await processNewImage(dataUrl, 'upload');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể đọc tệp ảnh.');
    }
  };

  const handleUseSample = async () => {
    setErrorMsg(null);
    try {
      const { dataUrl } = await urlToDataUrl(SAMPLE_FINGERPRINT_URL);
      await processNewImage(dataUrl, 'sample');
    } catch {
      setErrorMsg('Không thể tải ảnh vân tay mẫu.');
    }
  };

  const handleToggleContrast = async () => {
    if (!originalPreview) return;
    if (!useContrast) {
      try {
        const enhanced = enhancedPreview || (await enhanceImageContrast(originalPreview));
        setEnhancedPreview(enhanced);
        setUseContrast(true);
        const report = await assessImageQuality(enhanced, 'hoa-an');
        setQualityReport(report);
      } catch {
        setErrorMsg('Không thể xử lý tăng tương phản cho ảnh này.');
      }
    } else {
      setUseContrast(false);
      const report = await assessImageQuality(originalPreview, 'hoa-an');
      setQualityReport(report);
    }
  };

  const handleClearImage = () => {
    setOriginalPreview(null);
    setEnhancedPreview(null);
    setUseContrast(false);
    setQualityReport(null);
    setErrorMsg(null);
    onResultChange(null);
  };

  const handleAnalyze = async () => {
    if (!activePreview) return;

    setErrorMsg(null);
    let currentQuality = qualityReport;
    if (!currentQuality) {
      currentQuality = await assessImageQuality(activePreview, 'hoa-an');
      setQualityReport(currentQuality);
    }

    if (currentQuality.width < 120 || currentQuality.height < 120) {
      setErrorMsg(
        'Độ phân giải ảnh quá nhỏ (dưới 120 × 120 px). Vui lòng chụp lại rõ nét hơn hoặc chọn ảnh khác.'
      );
      return;
    }

    setIsScanning(true);
    try {
      const prepared = await prepareImageForApi(activePreview, false);
      const res = await analyzeHoaAn({
        imageBase64: prepared.base64,
        mimeType: prepared.mimeType,
        qualitySummary: currentQuality.summary,
        sourceType,
        imagePreview: activePreview,
      });
      onResultChange(res);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Lỗi khi phân tích vân tay. Vui lòng thử lại.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Tiêu đề & Tùy chọn lưu tạm */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#D9CBB8]">
        <div>
          <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
            Phân hệ Hoa Ấn
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#30251F] mt-1">
            Quan sát cấu trúc vân tay &amp; sơ đồ tâm – giao điểm
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#D9CBB8] text-xs font-medium text-[#30251F] cursor-pointer">
            <input
              type="checkbox"
              checked={saveTempEnabled}
              onChange={(e) => onToggleSaveTemp(e.target.checked)}
              className="accent-[#155B52] w-4 h-4 cursor-pointer"
            />
            <span>Lưu tạm trên trình duyệt</span>
          </label>

          <button
            type="button"
            onClick={() => {
              handleClearImage();
              onClearSession();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#49372C] hover:text-[#30251F] hover:border-[#B58A4B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Xóa dữ liệu phiên</span>
          </button>
        </div>
      </header>

      {/* Hướng dẫn chụp 4 bước */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PHOTO_STEPS.map((item) => (
          <div
            key={item.step}
            className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-4 space-y-1.5"
          >
            <p className="text-xs font-semibold text-[#B58A4B] tabular-nums">Bước {item.step}</p>
            <h2 className="text-lg font-semibold text-[#30251F]">{item.title}</h2>
            <p className="text-xs text-[#49372C] leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </section>

      {/* Khu vực tải ảnh & Kết quả */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cột trái: Khung ảnh & Bộ điều khiển */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#30251F]">Ảnh đầu ngón tay</h2>
            <span className="text-xs text-[#49372C]">PNG, JPG, JPEG · Tối đa 10 MB</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
            onChange={handleFileChange}
            className="hidden"
          />

          {!activePreview ? (
            <div className="border border-dashed border-[#B58A4B] rounded-xl bg-[#F3EEE5]/50 p-8 text-center space-y-4">
              <Fingerprint className="w-10 h-10 text-[#B58A4B] mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#30251F]">
                  Tải ảnh vân tay cận cảnh để kiểm tra độ nét
                </p>
                <p className="text-xs text-[#49372C]">
                  Hệ thống chỉ phân tích khi đường vân hiện rõ; ảnh mờ hoặc tối sẽ được báo chụp lại.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Mở máy ảnh</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#30251F] text-xs font-medium text-[#F3EEE5] hover:bg-[#49372C] transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Chọn ảnh từ máy</span>
                </button>
                <button
                  type="button"
                  onClick={handleUseSample}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#30251F] hover:border-[#B58A4B] transition-colors cursor-pointer"
                >
                  <span>Dùng ảnh mẫu</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative aspect-square rounded-xl overflow-hidden bg-[#30251F] border border-[#D9CBB8]">
                <img
                  src={activePreview}
                  alt="Ảnh vân tay đang kiểm tra"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />

                {isScanning && (
                  <div className="absolute inset-0 bg-[#30251F]/35 pointer-events-none overflow-hidden">
                    <div className="scan-beam w-full h-16 bg-gradient-to-b from-transparent via-[#B58A4B]/55 to-transparent border-b-2 border-[#B58A4B]" />
                    <div className="absolute bottom-4 inset-x-0 text-center">
                      <span className="inline-block px-3 py-1 rounded-md bg-[#30251F]/90 text-xs text-[#F3EEE5]">
                        Đang kiểm định chất lượng và đọc đường vân...
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Báo cáo kiểm tra chất lượng sơ bộ */}
              {qualityReport && (
                <div
                  className={`rounded-lg border p-3 text-xs leading-relaxed ${
                    qualityReport.isAcceptable
                      ? 'border-[#155B52]/35 bg-[#155B52]/5 text-[#155B52]'
                      : 'border-[#B58A4B] bg-[#B58A4B]/10 text-[#30251F]'
                  }`}
                >
                  <p className="font-semibold">
                    {qualityReport.isAcceptable
                      ? 'Kiểm tra sơ bộ đạt yêu cầu'
                      : 'Cảnh báo chất lượng ảnh'}
                  </p>
                  <p className="mt-1">{qualityReport.summary}</p>
                </div>
              )}

              {/* Thanh công cụ thao tác ảnh */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleToggleContrast}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    useContrast
                      ? 'bg-[#155B52] border-[#155B52] text-[#FFFFFF]'
                      : 'bg-[#F3EEE5] border-[#D9CBB8] text-[#30251F] hover:border-[#B58A4B]'
                  }`}
                >
                  <Contrast className="w-3.5 h-3.5" />
                  <span>{useContrast ? 'Đang tăng tương phản' : 'Tăng tương phản'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D9CBB8] bg-[#F3EEE5] text-xs font-medium text-[#30251F] hover:border-[#B58A4B] transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Chụp lại</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D9CBB8] bg-[#F3EEE5] text-xs font-medium text-[#30251F] hover:border-[#B58A4B] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Đổi ảnh</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearImage}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#49372C] hover:text-[#30251F] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa ảnh</span>
                </button>
              </div>

              <button
                type="button"
                disabled={isScanning}
                onClick={handleAnalyze}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#30251F] text-sm font-medium text-[#F3EEE5] hover:bg-[#49372C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ScanLine className="w-4 h-4" />
                <span>{isScanning ? 'Đang quét Hoa Ấn...' : 'Phân tích Hoa Ấn'}</span>
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-[#8A3B2C]/40 bg-[#8A3B2C]/10 p-3.5 flex items-start gap-2.5 text-xs text-[#30251F]">
              <AlertTriangle className="w-4 h-4 text-[#8A3B2C] shrink-0 mt-0.5" />
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}
        </div>

        {/* Cột phải: Kết quả phân tích */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-7">
          {!result ? (
            <div className="py-14 text-center space-y-3">
              <p className="font-display text-2xl text-[#30251F]">
                Chưa có kết quả phân tích Hoa Ấn
              </p>
              <p className="text-sm text-[#49372C] max-w-md mx-auto leading-relaxed">
                Hãy tải lên ảnh đầu ngón tay rõ nét hoặc nhấn &ldquo;Dùng ảnh mẫu&rdquo;, sau đó
                bấm &ldquo;Phân tích Hoa Ấn&rdquo; để xem phân loại nhóm vân và sơ đồ tâm – giao
                điểm.
              </p>
            </div>
          ) : !result.isAcceptable ? (
            <div className="border border-[#B58A4B] bg-[#F3EEE5]/60 rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#8A3B2C]">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-xl font-semibold text-[#30251F]">
                  Ảnh chưa đủ rõ để xác định vân tay
                </h3>
              </div>
              <p className="text-sm text-[#30251F] leading-relaxed">
                {result.rejectionReason ||
                  'Các đường vân chưa hiện rõ nét vùng tâm hoặc giao điểm. Vui lòng chụp lại ảnh cận cảnh, đủ sáng và không bị rung tay.'}
              </p>
              <p className="text-xs text-[#49372C]">
                Minh Tướng Quán cam kết không suy đoán hoặc tạo kết quả giả khi hình ảnh không đạt
                chuẩn quan sát.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Chụp lại ảnh vân tay</span>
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
              {/* Header kết quả */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D9CBB8]">
                <div>
                  <div className="text-xs text-[#49372C] flex items-center gap-2">
                    <span>{result.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#155B52] font-medium">Ảnh đạt chuẩn quan sát</span>
                  </div>
                  <h2 className="text-3xl font-semibold text-[#30251F] mt-1">
                    {result.patternGroup} — {result.subtypeName}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskMinhLuan(
                      `Hãy giải thích thêm về kết quả Hoa Ấn (${result.patternGroup} - ${result.subtypeName}) của tôi và gợi ý cách rèn luyện phù hợp.`
                    )
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] transition-colors cursor-pointer self-start whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Hỏi Minh Luận</span>
                </button>
              </div>

              {/* Thông số cấu trúc + Sơ đồ tâm/giao điểm */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-5 bg-[#F3EEE5]/70 border border-[#D9CBB8] rounded-xl p-4">
                  <p className="text-xs font-medium text-[#49372C] mb-2 text-center">
                    Sơ đồ định vị Tâm &amp; Giao điểm
                  </p>
                  <svg viewBox="0 0 100 100" className="w-full max-w-[200px] mx-auto aspect-square">
                    <rect
                      x="6"
                      y="6"
                      width="88"
                      height="88"
                      rx="44"
                      fill="#FFFFFF"
                      stroke="#D9CBB8"
                      strokeWidth="1.2"
                    />
                    {/* Lưới vân mô phỏng theo nhóm */}
                    {result.patternGroup === 'Vân Xoáy' && (
                      <>
                        {[36, 28, 20, 12].map((r) => (
                          <circle
                            key={r}
                            cx="50"
                            cy="50"
                            r={r}
                            fill="none"
                            stroke="#D9CBB8"
                            strokeWidth="1"
                          />
                        ))}
                      </>
                    )}
                    {result.patternGroup === 'Vân Móc' && (
                      <>
                        {[18, 26, 34].map((offset, idx) => (
                          <path
                            key={idx}
                            d={`M 18,${68 + idx * 4} Q 50,${18 - idx * 3} ${62 + offset * 0.4},72`}
                            fill="none"
                            stroke="#D9CBB8"
                            strokeWidth="1.1"
                          />
                        ))}
                      </>
                    )}
                    {result.patternGroup === 'Vân Cung' && (
                      <>
                        {[30, 42, 54, 66].map((y) => (
                          <path
                            key={y}
                            d={`M 14,${y + 12} Q 50,${y - 16} 86,${y + 12}`}
                            fill="none"
                            stroke="#D9CBB8"
                            strokeWidth="1.1"
                          />
                        ))}
                      </>
                    )}
                    {result.diagramPoints.cores.map((c, idx) => (
                      <g key={`c-${idx}`}>
                        <circle
                          cx={Math.max(15, Math.min(85, c.x))}
                          cy={Math.max(15, Math.min(85, c.y))}
                          r="4.2"
                          fill="#155B52"
                        />
                        <text
                          x={Math.max(15, Math.min(85, c.x))}
                          y={Math.max(15, Math.min(85, c.y)) - 6}
                          textAnchor="middle"
                          className="text-[5.5px] fill-[#155B52] font-semibold"
                        >
                          {c.label || 'Tâm'}
                        </text>
                      </g>
                    ))}
                    {result.diagramPoints.deltas.map((d, idx) => (
                      <g key={`d-${idx}`}>
                        <polygon
                          points={`${Math.max(15, Math.min(85, d.x))},${Math.max(15, Math.min(85, d.y)) - 4} ${Math.max(15, Math.min(85, d.x)) - 4},${Math.max(15, Math.min(85, d.y)) + 3} ${Math.max(15, Math.min(85, d.x)) + 4},${Math.max(15, Math.min(85, d.y)) + 3}`}
                          fill="#B58A4B"
                        />
                        <text
                          x={Math.max(15, Math.min(85, d.x))}
                          y={Math.max(15, Math.min(85, d.y)) + 9}
                          textAnchor="middle"
                          className="text-[5.5px] fill-[#49372C] font-medium"
                        >
                          {d.label || `GĐ ${idx + 1}`}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                <dl className="md:col-span-7 divide-y divide-[#D9CBB8] text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#49372C]">Số điểm tâm</dt>
                    <dd className="font-semibold text-[#30251F] tabular-nums">
                      {result.structuralFeatures.coreCount}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#49372C]">Số giao điểm</dt>
                    <dd className="font-semibold text-[#30251F] tabular-nums">
                      {result.structuralFeatures.deltaCount}
                    </dd>
                  </div>
                  <div className="py-2.5 space-y-1">
                    <dt className="text-[#49372C]">Hướng dòng vân</dt>
                    <dd className="font-medium text-[#30251F]">
                      {result.structuralFeatures.ridgeFlow}
                    </dd>
                  </div>
                  <div className="py-2.5 space-y-1">
                    <dt className="text-[#49372C]">Mật độ &amp; Cân đối</dt>
                    <dd className="font-medium text-[#30251F]">
                      {result.structuralFeatures.ridgeDensity} · {result.structuralFeatures.symmetry}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Giải thích hình thái */}
              <div className="space-y-2 pt-2 border-t border-[#D9CBB8]">
                <h3 className="text-lg font-semibold text-[#155B52]">
                  Quan sát hình thái học đường vân
                </h3>
                <p className="text-sm text-[#30251F] leading-relaxed">
                  {result.morphologicalExplanation}
                </p>
              </div>

              {/* Luận giải tham khảo */}
              <div className="border border-[#D9CBB8] rounded-xl p-5 bg-[#F3EEE5]/50 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xl font-semibold text-[#30251F]">
                    {result.culturalInterpretation.disclaimerLabel}
                  </h3>
                  <span className="text-xs text-[#B58A4B] font-medium">
                    Văn hóa truyền thống · Chiêm nghiệm
                  </span>
                </div>

                <p className="text-sm text-[#30251F] leading-relaxed">
                  {result.culturalInterpretation.overview}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#155B52]">
                      Xu hướng tích cực
                    </p>
                    <ul className="space-y-1 text-[#30251F] list-disc pl-4">
                      {result.culturalInterpretation.strengths.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B58A4B]">
                      Điểm cần lưu ý
                    </p>
                    <ul className="space-y-1 text-[#49372C] list-disc pl-4">
                      {result.culturalInterpretation.pointsToNote.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="text-sm text-[#30251F] pt-3 border-t border-[#D9CBB8]">
                  <span className="font-semibold">Gợi ý rèn luyện: </span>
                  {result.culturalInterpretation.advice}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Thư viện 3 nhóm vân chi tiết */}
      <section className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-8 space-y-6">
        <div className="pb-4 border-b border-[#D9CBB8]">
          <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
            Thư viện 3 nhóm vân cơ bản
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#30251F] mt-1">
            Phân biệt Vân Cung, Vân Móc và Vân Xoáy
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PATTERN_LIBRARY.map((item) => (
            <article
              key={item.id}
              className="border border-[#D9CBB8] rounded-xl p-5 bg-[#F3EEE5]/40 space-y-3"
            >
              <div>
                <p className="text-xs font-medium text-[#155B52]">{item.structure}</p>
                <h3 className="text-2xl font-semibold text-[#30251F] mt-0.5">{item.name}</h3>
                <p className="text-xs text-[#49372C] mt-0.5">{item.subtypes}</p>
              </div>
              <div className="space-y-2 text-sm leading-relaxed pt-2 border-t border-[#D9CBB8]">
                <p className="text-[#30251F]">
                  <span className="font-semibold">Hình thái: </span>
                  {item.morphology}
                </p>
                <p className="text-[#49372C]">
                  <span className="font-semibold text-[#30251F]">Ý nghĩa tham khảo: </span>
                  {item.cultural}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <DisclaimerBanner />

      <CameraCaptureModal
        isOpen={isCameraOpen}
        mode="hoa-an"
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => processNewImage(dataUrl, 'camera')}
      />
    </div>
  );
}
