import { Info } from 'lucide-react';

interface DisclaimerBannerProps {
  title?: string;
  compact?: boolean;
}

export function DisclaimerBanner({
  title = 'Lưu ý về phạm vi tham khảo',
  compact = false,
}: DisclaimerBannerProps) {
  return (
    <div
      className={`border border-[#D9CBB8] bg-[#FFFFFF]/80 rounded-xl ${
        compact ? 'px-4 py-3' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <Info className="w-4 h-4 text-[#155B52] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#49372C] leading-relaxed">
          <span className="font-semibold text-[#30251F]">{title}: </span>
          Mọi kết quả phân tích Hoa Ấn, Thủ Ấn, Diện Ấn và giải đáp từ Minh Luận chỉ dựa trên hình
          ảnh hoặc dữ liệu bạn cung cấp ở mức tham khảo văn hóa, giáo dục và giải trí. Ứng dụng
          không thay thế chẩn đoán y khoa và không khẳng định tuyệt đối về trí tuệ, tính cách, sức
          khỏe hay tương lai.
        </div>
      </div>
    </div>
  );
}
