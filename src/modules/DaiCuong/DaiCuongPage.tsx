import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Eye, Fingerprint, Hand, Search, UserCheck } from 'lucide-react';
import type { ModuleTab } from '../../types/analysis';
import { DisclaimerBanner } from '../../components/DisclaimerBanner';
import { InteractiveDiagrams } from './InteractiveDiagrams';
import { KNOWLEDGE_LIBRARY } from './knowledgeData';

interface DaiCuongPageProps {
  onNavigate: (tab: ModuleTab) => void;
}

export function DaiCuongPage({ onNavigate }: DaiCuongPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'Tất cả' | 'Hoa Ấn' | 'Thủ Ấn' | 'Diện Ấn'>('Tất cả');
  const [heroImgError, setHeroImgError] = useState(false);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KNOWLEDGE_LIBRARY.filter((entry) => {
      const matchGroup = groupFilter === 'Tất cả' || entry.group === groupFilter;
      if (!matchGroup) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.scientificObservation.toLowerCase().includes(q) ||
        entry.culturalInterpretation.toLowerCase().includes(q) ||
        entry.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, groupFilter]);

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
              Không gian nghiên cứu & chiêm nghiệm Á Đông
            </p>
            <h1 className="text-4xl sm:text-5xl font-semibold text-[#30251F] leading-[1.12] text-balance">
              Hợp nhất Hoa Ấn, Thủ Ấn và Diện Ấn trong một hệ thống chuẩn mực
            </h1>
            <p className="text-sm sm:text-base text-[#49372C] leading-relaxed max-w-2xl">
              Minh Tướng Quán kết hợp quan sát hình thái học trực quan với kho tàng văn hóa nhân
              tướng Á Đông, phân tách rạch ròi giữa đặc điểm vật lý đo được và phần luận giải tham
              khảo cùng trợ lý AI Minh Luận.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('hoa-an')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#30251F] text-sm font-medium text-[#F3EEE5] hover:bg-[#49372C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Bắt đầu với Hoa Ấn</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('minh-luan')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D9CBB8] bg-[#F3EEE5] text-sm font-medium text-[#30251F] hover:border-[#B58A4B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Trò chuyện cùng Minh Luận</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#30251F]">
          {!heroImgError ? (
            <img
              src="/src/assets/images/hero_minh_tuong_quan_1797506182719.jpg"
              alt="Bàn thư phòng Á Đông với cuộn giấy, nghiên mực và la bàn đồng tại Minh Tướng Quán"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#30251F] text-[#F3EEE5]">
              <BookOpen className="w-10 h-10 text-[#B58A4B] mb-3" />
              <p className="font-display text-2xl">Minh Tướng Quán</p>
            </div>
          )}
        </div>
      </section>

      {/* Tổng quan 3 phân hệ */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            id: 'hoa-an' as ModuleTab,
            icon: Fingerprint,
            kicker: 'Phân hệ thứ nhất',
            title: 'Hoa Ấn (Vân tay)',
            desc: 'Kiểm định độ nét ảnh đầu ngón tay, xác định nhóm vân Cung, Móc hoặc Xoáy cùng sơ đồ điểm tâm và giao điểm.',
            action: 'Mở Hoa Ấn',
          },
          {
            id: 'thu-an' as ModuleTab,
            icon: Hand,
            kicker: 'Phân hệ thứ hai',
            title: 'Thủ Ấn (Chỉ tay)',
            desc: 'Chụp ảnh hoặc chọn đặc điểm Sinh đạo, Trí đạo, Tâm đạo, Định mệnh và Thất Gò để xem luận giải ba giai đoạn.',
            action: 'Mở Thủ Ấn',
          },
          {
            id: 'dien-an' as ModuleTab,
            icon: UserCheck,
            kicker: 'Phân hệ thứ ba',
            title: 'Diện Ấn (Khuôn mặt)',
            desc: 'Quan sát tỷ lệ Tam Đình (Thượng, Trung, Hạ) và Ngũ Quan (Tai, Mày, Mắt, Mũi, Miệng) kèm lịch sử quét trong phiên.',
            action: 'Mở Diện Ấn',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#49372C] tracking-wide">{item.kicker}</span>
                  <Icon className="w-5 h-5 text-[#B58A4B]" />
                </div>
                <h2 className="text-2xl font-semibold text-[#30251F]">{item.title}</h2>
                <p className="text-sm text-[#49372C] leading-relaxed">{item.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(item.id)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#155B52] hover:text-[#30251F] transition-colors cursor-pointer self-start"
              >
                <span>{item.action}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </section>

      {/* Sơ đồ tương tác */}
      <InteractiveDiagrams />

      {/* Thư viện kiến thức có tìm kiếm & lọc */}
      <section className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#D9CBB8]">
          <div>
            <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
              Thư viện kiến thức nền tảng
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#30251F] mt-1">
              Phân tách Quan sát hình thái và Diễn giải văn hóa
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#49372C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm thuật ngữ, bộ vị..."
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#F3EEE5] border border-[#D9CBB8] rounded-lg text-[#30251F] placeholder:text-[#49372C]/60 focus:outline-none focus:border-[#B58A4B]"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#F3EEE5] border border-[#D9CBB8] rounded-lg">
              {(['Tất cả', 'Hoa Ấn', 'Thủ Ấn', 'Diện Ấn'] as const).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setGroupFilter(grp)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    groupFilter === grp
                      ? 'bg-[#30251F] text-[#F3EEE5]'
                      : 'text-[#49372C] hover:text-[#30251F]'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#49372C]">
            Không tìm thấy mục kiến thức phù hợp với từ khóa &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="border border-[#D9CBB8] rounded-xl p-5 bg-[#F3EEE5]/40 space-y-4"
              >
                <div>
                  <div className="text-xs text-[#49372C] flex items-center gap-2">
                    <span className="font-medium text-[#155B52]">{entry.group}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.subtitle}</span>
                  </div>
                  <h3 className="text-2xl font-semibold text-[#30251F] mt-1">{entry.title}</h3>
                </div>

                <div className="space-y-3 text-sm leading-relaxed">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#155B52] mb-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Quan sát & Đo lường</span>
                    </p>
                    <p className="text-[#30251F]">{entry.scientificObservation}</p>
                  </div>
                  <div className="pt-3 border-t border-[#D9CBB8]">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B58A4B] mb-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Diễn giải văn hóa truyền thống</span>
                    </p>
                    <p className="text-[#49372C]">{entry.culturalInterpretation}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <DisclaimerBanner />
    </div>
  );
}
