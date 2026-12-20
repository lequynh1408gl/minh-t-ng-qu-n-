import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  History,
  ImagePlus,
  MessageCircle,
  ScanLine,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { DienAnResult, ImageQualityReport } from '../../types/analysis';
import {
  assessImageQuality,
  fileToDataUrl,
  prepareImageForApi,
  urlToDataUrl,
  validateUploadFile,
} from '../../services/imageQualityService';
import { analyzeDienAn } from '../../services/minhLuanService';
import { CameraCaptureModal } from '../../components/CameraCaptureModal';
import { DisclaimerBanner } from '../../components/DisclaimerBanner';

interface DienAnPageProps {
  result: DienAnResult | null;
  history: DienAnResult[];
  onResultCreated: (res: DienAnResult) => void;
  onSelectHistory: (res: DienAnResult | null) => void;
  onAskMinhLuan: (prompt?: string) => void;
}

const SAMPLE_FACE_URL = '/src/assets/images/sample_dien_an_khuon_mat_1797506183206.jpg';

export function DienAnPage({
  result,
  history,
  onResultCreated,
  onSelectHistory,
  onAskMinhLuan,
}: DienAnPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(result?.imagePreview ?? null);
  const [sourceType, setSourceType] = useState<'upload' | 'camera' | 'sample'>(
    result?.sourceType ?? 'upload'
  );
  const [qualityReport, setQualityReport] = useState<ImageQualityReport | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSetImage = async (dataUrl: string, src: 'upload' | 'camera' | 'sample') => {
    setErrorMsg(null);
    setPreview(dataUrl);
    setSourceType(src);

    try {
      const report = await assessImageQuality(dataUrl, 'dien-an');
      setQualityReport(report);
    } catch {
      setQualityReport(null);
      setErrorMsg('Không thể kiểm tra chất lượng ảnh khuôn mặt.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      await handleSetImage(dataUrl, 'upload');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể đọc tệp ảnh.');
    }
  };

  const handleUseSample = async () => {
    setErrorMsg(null);
    try {
      const { dataUrl } = await urlToDataUrl(SAMPLE_FACE_URL);
      await handleSetImage(dataUrl, 'sample');
    } catch {
      setErrorMsg('Không thể tải ảnh chân dung mẫu.');
    }
  };

  const handleAnalyze = async () => {
    if (!preview) return;
    setErrorMsg(null);

    const q = qualityReport || (await assessImageQuality(preview, 'dien-an'));
    setQualityReport(q);

    if (q.width < 120 || q.height < 120) {
      setErrorMsg(
        'Độ phân giải ảnh quá nhỏ (dưới 120 × 120 px). Vui lòng chụp lại chính diện, đủ sáng và rõ nét.'
      );
      return;
    }

    setIsScanning(true);
    try {
      const prepared = await prepareImageForApi(preview, false);
      const res = await analyzeDienAn({
        imageBase64: prepared.base64,
        mimeType: prepared.mimeType,
        sourceType,
        imagePreview: preview,
      });
      onResultCreated(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi phân tích Diện Ấn.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-[#D9CBB8]">
        <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
          Phân hệ Diện Ấn
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#30251F] mt-1">
          Phân tích Tam Đình &amp; Ngũ Quan trên khuôn mặt chính diện
        </h1>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cột trái: Ảnh & Lịch sử quét phiên */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#30251F]">Ảnh khuôn mặt</h2>
              <span className="text-xs text-[#49372C]">Chính diện · Không che trán</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,image/png,image/jpeg"
              onChange={handleFileUpload}
              className="hidden"
            />

            {!preview ? (
              <div className="border border-dashed border-[#B58A4B] rounded-xl bg-[#F3EEE5]/50 p-7 text-center space-y-4">
                <UserCheck className="w-10 h-10 text-[#B58A4B] mx-auto" />
                <p className="text-sm text-[#30251F]">
                  Chụp hoặc tải ảnh chân dung nhìn thẳng để quan sát tỷ lệ Thượng – Trung – Hạ đình
                  và Ngũ Quan.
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
                    alt="Ảnh chân dung Diện Ấn"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {/* Lưới chia Tam Đình tinh tế */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between py-[28%] px-4 opacity-50">
                    <div className="border-t border-dashed border-[#B58A4B]" />
                    <div className="border-t border-dashed border-[#B58A4B]" />
                  </div>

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
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#49372C] cursor-pointer"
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
                  <span>{isScanning ? 'Đang quét Diện Ấn...' : 'Phân tích Diện Ấn'}</span>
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

          {/* Lịch sử quét gần đây trong phiên */}
          <div className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#B58A4B]" />
                <h3 className="text-lg font-semibold text-[#30251F]">
                  Lịch sử quét trong phiên ({history.length})
                </h3>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectHistory(null)}
                  className="text-xs text-[#49372C] hover:text-[#30251F] cursor-pointer"
                >
                  Ẩn báo cáo
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-[#49372C]">Chưa có lượt quét Diện Ấn nào trong phiên này.</p>
            ) : (
              <div className="divide-y divide-[#D9CBB8]">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectHistory(item);
                      if (item.imagePreview) setPreview(item.imagePreview);
                    }}
                    className={`w-full py-2.5 px-2 text-left flex items-center justify-between gap-3 rounded-lg transition-colors cursor-pointer ${
                      result?.id === item.id ? 'bg-[#F3EEE5]' : 'hover:bg-[#F3EEE5]/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#30251F] truncate">
                        {item.isAcceptable ? 'Báo cáo Diện Ấn đạt chuẩn' : 'Ảnh chưa đạt chuẩn'}
                      </p>
                      <p className="text-xs text-[#49372C]">{item.createdAt}</p>
                    </div>
                    <span className="text-xs text-[#155B52] font-medium shrink-0">Xem lại</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Cột phải: Báo cáo Diện Ấn */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-7">
          {!result ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-2xl text-[#30251F]">
                Chưa có báo cáo phân tích Diện Ấn
              </p>
              <p className="text-sm text-[#49372C] max-w-md mx-auto leading-relaxed">
                Hãy chụp hoặc tải ảnh chân dung chính diện (hoặc chọn ảnh mẫu) để nhận báo cáo chi
                tiết về Tam Đình, Ngũ Quan, tính cách, định hướng nghề nghiệp và lời khuyên.
              </p>
            </div>
          ) : !result.isAcceptable ? (
            <div className="border border-[#B58A4B] bg-[#F3EEE5]/60 rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#8A3B2C]">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-xl font-semibold text-[#30251F]">
                  Ảnh khuôn mặt chưa đủ điều kiện phân tích
                </h3>
              </div>
              <p className="text-sm text-[#30251F] leading-relaxed">
                {result.rejectionReason ||
                  'Ảnh chưa rõ nét, bị nghiêng hoặc thiếu ánh sáng ở vùng Tam Đình – Ngũ Quan. Vui lòng chụp lại chính diện.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Chụp lại khuôn mặt</span>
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
                    Báo cáo Tam Đình &amp; Ngũ Quan
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskMinhLuan(
                      'Dựa trên kết quả Diện Ấn (Tam Đình và Ngũ Quan) vừa phân tích, tôi nên phát huy điểm mạnh nào và rèn luyện gì thêm?'
                    )
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] transition-colors cursor-pointer self-start whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Hỏi Minh Luận</span>
                </button>
              </div>

              {/* 1. Tổng quan Tam Đình & Ngũ Quan */}
              <div className="space-y-4">
                <h3 className="text-2xl font-semibold text-[#30251F]">
                  1. Tổng quan Tam Đình &amp; Ngũ Quan
                </h3>
                <p className="text-sm text-[#30251F] leading-relaxed">{result.report.overview}</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { title: 'Thượng Đình', text: result.tamDinh.thuongDinh },
                    { title: 'Trung Đình', text: result.tamDinh.trungDinh },
                    { title: 'Hạ Đình', text: result.tamDinh.haDinh },
                  ].map((zone) => (
                    <div
                      key={zone.title}
                      className="border border-[#D9CBB8] rounded-xl p-4 bg-[#F3EEE5]/45 space-y-1"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#B58A4B]">
                        {zone.title}
                      </p>
                      <p className="text-sm text-[#30251F] leading-relaxed">{zone.text}</p>
                    </div>
                  ))}
                </div>

                <p className="text-sm text-[#49372C]">
                  <span className="font-semibold text-[#30251F]">Cân đối tổng thể: </span>
                  {result.tamDinh.balanceNote}
                </p>

                <div className="divide-y divide-[#D9CBB8] border border-[#D9CBB8] rounded-xl px-4 text-sm">
                  {[
                    { label: 'Tai', value: result.nguQuan.tai },
                    { label: 'Mày', value: result.nguQuan.may },
                    { label: 'Mắt', value: result.nguQuan.mat },
                    { label: 'Mũi', value: result.nguQuan.mui },
                    { label: 'Miệng', value: result.nguQuan.mieng },
                  ].map((q) => (
                    <div key={q.label} className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <span className="sm:col-span-2 font-semibold text-[#30251F]">{q.label}</span>
                      <span className="sm:col-span-10 text-[#49372C]">{q.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Tính cách */}
              <div className="space-y-3 pt-4 border-t border-[#D9CBB8]">
                <h3 className="text-2xl font-semibold text-[#30251F]">
                  2. Tính cách (Tích cực &amp; Điểm cần lưu ý)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="border border-[#D9CBB8] rounded-xl p-4 bg-[#155B52]/5 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#155B52]">
                      Điểm tích cực nổi bật
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-[#30251F]">
                      {result.report.personalityPositive.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border border-[#D9CBB8] rounded-xl p-4 bg-[#F3EEE5]/50 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B58A4B]">
                      Điểm cần lưu ý
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-[#49372C]">
                      {result.report.personalityCaution.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 3. Hướng phát triển & nghề nghiệp */}
              <div className="space-y-2 pt-4 border-t border-[#D9CBB8]">
                <h3 className="text-2xl font-semibold text-[#30251F]">
                  3. Hướng phát triển &amp; nghề nghiệp tham khảo
                </h3>
                <p className="text-sm text-[#30251F] leading-relaxed">
                  {result.report.careerAndDevelopment}
                </p>
              </div>

              {/* 4. Vận hạn & lời khuyên cải thiện */}
              <div className="space-y-2 pt-4 border-t border-[#D9CBB8]">
                <h3 className="text-2xl font-semibold text-[#30251F]">
                  4. Vận hạn &amp; lời khuyên cải thiện
                </h3>
                <p className="text-sm text-[#49372C] leading-relaxed">
                  {result.report.fortuneAndAdvice}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <DisclaimerBanner />

      <CameraCaptureModal
        isOpen={isCameraOpen}
        mode="dien-an"
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => handleSetImage(dataUrl, 'camera')}
      />
    </div>
  );
}
