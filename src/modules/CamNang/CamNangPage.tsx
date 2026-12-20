import { Camera, Download, Eraser, Printer, ShieldCheck } from 'lucide-react';
import type { SessionContextSnapshot } from '../../types/analysis';
import { DisclaimerBanner } from '../../components/DisclaimerBanner';

interface CamNangPageProps {
  session: SessionContextSnapshot;
  saveTempEnabled: boolean;
  onToggleSaveTemp: (val: boolean) => void;
  onClearAllSession: () => void;
}

function buildPlainTextReport(session: SessionContextSnapshot): string {
  const lines: string[] = [
    '====================================================',
    'MINH TƯỚNG QUÁN — BÁO CÁO TỔNG HỢP PHIÊN QUAN SÁT',
    `Thời gian xuất báo cáo: ${new Date().toLocaleString('vi-VN')}`,
    '====================================================',
    '',
    'LƯU Ý: Báo cáo chỉ phục vụ mục đích tham khảo văn hóa, giáo dục và giải trí;',
    'không thay thế chẩn đoán y khoa và không khẳng định tuyệt đối về tương lai.',
    '',
  ];

  if (session.hoaAn && session.hoaAn.isAcceptable) {
    const h = session.hoaAn;
    lines.push('1. PHÂN HỆ HOA ẤN (VÂN TAY)');
    lines.push(`- Thời gian: ${h.createdAt}`);
    lines.push(`- Phân loại: ${h.patternGroup} (${h.subtypeName})`);
    lines.push(
      `- Đặc điểm cấu trúc: ${h.structuralFeatures.coreCount} tâm, ${h.structuralFeatures.deltaCount} giao điểm · ${h.structuralFeatures.ridgeFlow}`
    );
    lines.push(`- Quan sát hình thái: ${h.morphologicalExplanation}`);
    lines.push(`- Luận giải tham khảo: ${h.culturalInterpretation.overview}`);
    lines.push(`- Gợi ý rèn luyện: ${h.culturalInterpretation.advice}`);
    lines.push('');
  } else {
    lines.push('1. PHÂN HỆ HOA ẤN (VÂN TAY): Chưa có kết quả hợp lệ trong phiên.');
    lines.push('');
  }

  if (session.thuAn && session.thuAn.isAcceptable) {
    const t = session.thuAn;
    lines.push('2. PHÂN HỆ THỦ ẤN (CHỈ TAY)');
    lines.push(`- Thời gian: ${t.createdAt}`);
    lines.push(`- Sinh đạo: ${t.linesObservation.sinhDao}`);
    lines.push(`- Trí đạo: ${t.linesObservation.triDao}`);
    lines.push(`- Tâm đạo: ${t.linesObservation.tamDao}`);
    lines.push(`- Định mệnh: ${t.linesObservation.dinhMenh}`);
    t.lifeStages.forEach((s) => {
      lines.push(`- ${s.stageName} (${s.ageRangeNote}): ${s.summary}`);
      lines.push(`  + Tích cực: ${s.positive}`);
      lines.push(`  + Lưu ý: ${s.limitation}`);
      lines.push(`  + Lời khuyên: ${s.advice}`);
    });
    lines.push(`- Tổng kết: ${t.overallAdvice}`);
    lines.push('');
  } else {
    lines.push('2. PHÂN HỆ THỦ ẤN (CHỈ TAY): Chưa có kết quả hợp lệ trong phiên.');
    lines.push('');
  }

  if (session.dienAn && session.dienAn.isAcceptable) {
    const d = session.dienAn;
    lines.push('3. PHÂN HỆ DIỆN ẤN (KHUÔN MẶT)');
    lines.push(`- Thời gian: ${d.createdAt}`);
    lines.push(`- Thượng đình: ${d.tamDinh.thuongDinh}`);
    lines.push(`- Trung đình: ${d.tamDinh.trungDinh}`);
    lines.push(`- Hạ đình: ${d.tamDinh.haDinh}`);
    lines.push(`- Ngũ Quan: Tai (${d.nguQuan.tai}); Mày (${d.nguQuan.may}); Mắt (${d.nguQuan.mat}); Mũi (${d.nguQuan.mui}); Miệng (${d.nguQuan.mieng})`);
    lines.push(`- Tổng quan: ${d.report.overview}`);
    lines.push(`- Hướng phát triển & nghề nghiệp: ${d.report.careerAndDevelopment}`);
    lines.push(`- Vận hạn & lời khuyên cải thiện: ${d.report.fortuneAndAdvice}`);
    lines.push('');
  } else {
    lines.push('3. PHÂN HỆ DIỆN ẤN (KHUÔN MẶT): Chưa có kết quả hợp lệ trong phiên.');
    lines.push('');
  }

  return lines.join('\n');
}

export function CamNangPage({
  session,
  saveTempEnabled,
  onToggleSaveTemp,
  onClearAllSession,
}: CamNangPageProps) {
  const hasAnyResult = Boolean(
    session.hoaAn?.isAcceptable || session.thuAn?.isAcceptable || session.dienAn?.isAcceptable
  );

  const handleDownloadTxt = () => {
    const content = buildPlainTextReport(session);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bao-cao-minh-tuong-quan-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-[#D9CBB8] no-print">
        <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
          Cẩm nang &amp; Thư tịch
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#30251F] mt-1">
          Quy chuẩn chụp ảnh, bảo mật dữ liệu và xuất báo cáo phiên
        </h1>
      </header>

      {/* Hướng dẫn chụp ảnh chuẩn cho 3 mảng */}
      <section className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-7 space-y-5 no-print">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-[#B58A4B]" />
          <h2 className="text-2xl font-semibold text-[#30251F]">
            Hướng dẫn chụp ảnh đạt chuẩn quan sát
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
          <div className="border border-[#D9CBB8] rounded-xl p-4 bg-[#F3EEE5]/45 space-y-2">
            <h3 className="text-xl font-semibold text-[#30251F]">1. Ảnh Vân tay (Hoa Ấn)</h3>
            <ul className="list-disc pl-4 space-y-1.5 text-[#49372C]">
              <li>Rửa sạch và lau khô đầu ngón tay trước khi chụp.</li>
              <li>Chiếu sáng xiên nhẹ từ cửa sổ hoặc đèn bàn để đường vân nổi rõ rãnh.</li>
              <li>Chạm lấy nét cận cảnh ở khoảng cách 10–15 cm, giữ chắc tay tránh nhòe.</li>
              <li>Sử dụng nút &ldquo;Tăng tương phản&rdquo; nếu đường vân hơi mảnh hoặc nhạt.</li>
            </ul>
          </div>

          <div className="border border-[#D9CBB8] rounded-xl p-4 bg-[#F3EEE5]/45 space-y-2">
            <h3 className="text-xl font-semibold text-[#30251F]">2. Ảnh Lòng bàn tay (Thủ Ấn)</h3>
            <ul className="list-disc pl-4 space-y-1.5 text-[#49372C]">
              <li>Duỗi bàn tay tự nhiên, không khum quá sâu làm gập bóng các đường chỉ.</li>
              <li>Đặt nền tối hoặc trung tính phía sau bàn tay để máy ảnh dễ đo sáng.</li>
              <li>Tránh ánh đèn flash chiếu trực diện gây lóa da lòng bàn tay.</li>
              <li>Có thể kết hợp chọn đặc điểm thủ công nếu đường phụ quá mờ.</li>
            </ul>
          </div>

          <div className="border border-[#D9CBB8] rounded-xl p-4 bg-[#F3EEE5]/45 space-y-2">
            <h3 className="text-xl font-semibold text-[#30251F]">3. Ảnh Khuôn mặt (Diện Ấn)</h3>
            <ul className="list-disc pl-4 space-y-1.5 text-[#49372C]">
              <li>Nhìn thẳng chính diện vào ống kính, giữ đầu cân bằng không nghiêng.</li>
              <li>Vén gọn tóc mái để lộ rõ Thượng đình (vùng trán) và hai bên tai.</li>
              <li>Thả lỏng cơ mặt tự nhiên, tránh đeo kính râm hoặc khẩu trang.</li>
              <li>Ánh sáng đều hai bên mặt để quan sát rõ Ngũ Quan.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Cam kết quyền riêng tư & Quản lý dữ liệu phiên */}
      <section className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-7 space-y-5 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#D9CBB8]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#155B52]" />
            <div>
              <h2 className="text-2xl font-semibold text-[#30251F]">
                Cam kết quyền riêng tư &amp; Xóa dữ liệu
              </h2>
              <p className="text-xs text-[#49372C]">
                Không yêu cầu tài khoản đăng nhập · Không lưu trữ lâu dài trên máy chủ
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D9CBB8] bg-[#F3EEE5] text-xs font-medium text-[#30251F] cursor-pointer">
              <input
                type="checkbox"
                checked={saveTempEnabled}
                onChange={(e) => onToggleSaveTemp(e.target.checked)}
                className="accent-[#155B52] w-4 h-4"
              />
              <span>Lưu tạm kết quả trên trình duyệt</span>
            </label>

            <button
              type="button"
              onClick={onClearAllSession}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#30251F] text-xs font-medium text-[#F3EEE5] hover:bg-[#49372C] transition-colors cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Xóa toàn bộ dữ liệu phiên</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-[#49372C] leading-relaxed">
          <p>
            Hình ảnh bạn tải lên hoặc chụp từ máy ảnh chỉ được xử lý tức thời cho phiên quan sát
            hiện tại. Tùy chọn &ldquo;Lưu tạm trên trình duyệt&rdquo; mặc định luôn tắt và chỉ giữ
            bản tóm tắt trên thiết bị của chính bạn khi bạn chủ động bật.
          </p>
          <p>
            Bất cứ lúc nào, bạn có thể nhấn &ldquo;Xóa toàn bộ dữ liệu phiên&rdquo; để làm sạch ngay
            mọi ảnh xem trước, kết quả Hoa Ấn, Thủ Ấn, Diện Ấn và lịch sử đối thoại Minh Luận.
          </p>
        </div>
      </section>

      {/* Xem lại & Xuất báo cáo phiên */}
      <section className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#D9CBB8]">
          <div>
            <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
              Hồ sơ phiên hiện tại
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#30251F] mt-1">
              Tổng hợp kết quả Hoa Ấn · Thủ Ấn · Diện Ấn
            </h2>
          </div>

          <div className="flex flex-wrap gap-2.5 no-print">
            <button
              type="button"
              disabled={!hasAnyResult}
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D9CBB8] bg-[#F3EEE5] text-xs font-medium text-[#30251F] hover:border-[#B58A4B] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Tải báo cáo (.txt)</span>
            </button>

            <button
              type="button"
              disabled={!hasAnyResult}
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>In / Lưu PDF</span>
            </button>
          </div>
        </div>

        {!hasAnyResult ? (
          <div className="py-10 text-center text-sm text-[#49372C]">
            Chưa có kết quả hợp lệ nào được ghi nhận trong phiên này. Hãy thực hiện quét hoặc phân
            tích ở Hoa Ấn, Thủ Ấn hoặc Diện Ấn để lưu báo cáo tổng hợp tại đây.
          </div>
        ) : (
          <div className="space-y-6 text-sm leading-relaxed">
            {session.hoaAn?.isAcceptable && (
              <div className="border border-[#D9CBB8] rounded-xl p-5 space-y-2">
                <p className="text-xs text-[#155B52] font-semibold">
                  Hoa Ấn (Vân tay) · {session.hoaAn.createdAt}
                </p>
                <h3 className="text-2xl font-semibold text-[#30251F]">
                  {session.hoaAn.patternGroup} — {session.hoaAn.subtypeName}
                </h3>
                <p className="text-[#30251F]">{session.hoaAn.morphologicalExplanation}</p>
                <p className="text-[#49372C]">{session.hoaAn.culturalInterpretation.overview}</p>
              </div>
            )}

            {session.thuAn?.isAcceptable && (
              <div className="border border-[#D9CBB8] rounded-xl p-5 space-y-2">
                <p className="text-xs text-[#155B52] font-semibold">
                  Thủ Ấn (Chỉ tay) · {session.thuAn.createdAt}
                </p>
                <h3 className="text-2xl font-semibold text-[#30251F]">Tóm tắt chỉ tay &amp; Vận trình</h3>
                <p className="text-[#30251F]">
                  <span className="font-semibold">Sinh đạo: </span>
                  {session.thuAn.linesObservation.sinhDao}
                </p>
                <p className="text-[#30251F]">
                  <span className="font-semibold">Trí đạo: </span>
                  {session.thuAn.linesObservation.triDao}
                </p>
                <p className="text-[#30251F]">
                  <span className="font-semibold">Tâm đạo: </span>
                  {session.thuAn.linesObservation.tamDao}
                </p>
                <p className="text-[#49372C]">{session.thuAn.overallAdvice}</p>
              </div>
            )}

            {session.dienAn?.isAcceptable && (
              <div className="border border-[#D9CBB8] rounded-xl p-5 space-y-2">
                <p className="text-xs text-[#155B52] font-semibold">
                  Diện Ấn (Khuôn mặt) · {session.dienAn.createdAt}
                </p>
                <h3 className="text-2xl font-semibold text-[#30251F]">
                  Tổng quan Tam Đình &amp; Ngũ Quan
                </h3>
                <p className="text-[#30251F]">{session.dienAn.report.overview}</p>
                <p className="text-[#49372C]">
                  <span className="font-semibold text-[#30251F]">Định hướng &amp; Lời khuyên: </span>
                  {session.dienAn.report.fortuneAndAdvice}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      <DisclaimerBanner />
    </div>
  );
}
