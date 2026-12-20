import { useEffect, useState } from 'react';
import {
  BookMarked,
  Compass,
  Fingerprint,
  Hand,
  Menu,
  MessageCircle,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  ChatMessage,
  DienAnResult,
  HoaAnResult,
  ModuleTab,
  SessionContextSnapshot,
  ThuAnResult,
} from './types/analysis';
import { DaiCuongPage } from './modules/DaiCuong/DaiCuongPage';
import { HoaAnPage } from './modules/HoaAn/HoaAnPage';
import { ThuAnPage } from './modules/ThuAn/ThuAnPage';
import { DienAnPage } from './modules/DienAn/DienAnPage';
import { MinhLuanChat } from './modules/MinhLuan/MinhLuanChat';
import { CamNangPage } from './modules/CamNang/CamNangPage';
import { DisclaimerBanner } from './components/DisclaimerBanner';

const TEMP_STORAGE_KEY = 'minh_tuong_quan_temp_session_v1';

const NAV_ITEMS: Array<{
  id: ModuleTab;
  label: string;
  shortLabel: string;
  icon: typeof Compass;
}> = [
  { id: 'dai-cuong', label: 'Đại cương', shortLabel: 'Đại cương', icon: Compass },
  { id: 'hoa-an', label: 'Hoa Ấn (Vân tay)', shortLabel: 'Hoa Ấn', icon: Fingerprint },
  { id: 'thu-an', label: 'Thủ Ấn (Chỉ tay)', shortLabel: 'Thủ Ấn', icon: Hand },
  { id: 'dien-an', label: 'Diện Ấn (Khuôn mặt)', shortLabel: 'Diện Ấn', icon: UserCheck },
  { id: 'minh-luan', label: 'Minh Luận (Trợ lý AI)', shortLabel: 'Minh Luận', icon: MessageCircle },
  { id: 'cam-nang', label: 'Cẩm nang & Thư tịch', shortLabel: 'Cẩm nang', icon: BookMarked },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ModuleTab>('dai-cuong');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQuickDrawerOpen, setIsQuickDrawerOpen] = useState(false);
  const [saveTempEnabled, setSaveTempEnabled] = useState(false);

  const [hoaAn, setHoaAn] = useState<HoaAnResult | null>(null);
  const [thuAn, setThuAn] = useState<ThuAnResult | null>(null);
  const [dienAn, setDienAn] = useState<DienAnResult | null>(null);
  const [dienAnHistory, setDienAnHistory] = useState<DienAnResult[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  // Chỉ khôi phục nếu người dùng đã chủ động bật lưu tạm trước đó
  useEffect(() => {
    try {
      const raw = localStorage.getItem(TEMP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SessionContextSnapshot>;
        setSaveTempEnabled(true);
        if (parsed.hoaAn) setHoaAn(parsed.hoaAn);
        if (parsed.thuAn) setThuAn(parsed.thuAn);
        if (parsed.dienAn) setDienAn(parsed.dienAn);
        if (Array.isArray(parsed.dienAnHistory)) setDienAnHistory(parsed.dienAnHistory);
      }
    } catch {
      localStorage.removeItem(TEMP_STORAGE_KEY);
    }
  }, []);

  // Đồng bộ hoặc xóa localStorage theo công tắc lưu tạm
  useEffect(() => {
    if (!saveTempEnabled) {
      localStorage.removeItem(TEMP_STORAGE_KEY);
      return;
    }
    try {
      const stripPreview = <T extends { imagePreview?: string }>(item: T | null): T | null => {
        if (!item) return null;
        const { imagePreview: _omit, ...rest } = item;
        return rest as T;
      };
      const snapshot: SessionContextSnapshot = {
        hoaAn: stripPreview(hoaAn),
        thuAn: stripPreview(thuAn),
        dienAn: stripPreview(dienAn),
        dienAnHistory: dienAnHistory.slice(0, 5).map((d) => {
          const { imagePreview: _omit, ...rest } = d;
          return rest as DienAnResult;
        }),
      };
      localStorage.setItem(TEMP_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }, [saveTempEnabled, hoaAn, thuAn, dienAn, dienAnHistory]);

  const sessionSnapshot: SessionContextSnapshot = {
    hoaAn,
    thuAn,
    dienAn,
    dienAnHistory,
  };

  const handleDienAnCreated = (res: DienAnResult) => {
    setDienAn(res);
    setDienAnHistory((prev) => [res, ...prev].slice(0, 8));
  };

  const handleClearAllSession = () => {
    setHoaAn(null);
    setThuAn(null);
    setDienAn(null);
    setDienAnHistory([]);
    setChatMessages([]);
    setSaveTempEnabled(false);
    localStorage.removeItem(TEMP_STORAGE_KEY);
  };

  const handleOpenMinhLuanWithPrompt = (prompt?: string) => {
    if (prompt) {
      setPendingPrompt(prompt);
    }
    if (activeTab !== 'minh-luan') {
      setIsQuickDrawerOpen(true);
    }
  };

  const navigateTo = (tab: ModuleTab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3EEE5] text-[#30251F]">
      {/* Topbar: Hợp đồng 3 vùng tinh gọn */}
      <header className="sticky top-0 z-30 bg-[#F3EEE5]/95 backdrop-blur-sm border-b border-[#D9CBB8] no-print">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Vùng 1: Tên thương hiệu 1 dòng */}
          <button
            type="button"
            onClick={() => navigateTo('dai-cuong')}
            className="font-display text-2xl font-bold tracking-wide text-[#30251F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            MINH TƯỚNG QUÁN
          </button>

          {/* Vùng 2: 5 liên kết điều hướng ngắn 1 dòng */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#49372C]">
            {NAV_ITEMS.filter((item) => item.id !== 'minh-luan').map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === item.id
                    ? 'border-[#B58A4B] text-[#30251F]'
                    : 'border-transparent hover:text-[#30251F]'
                }`}
              >
                {item.shortLabel}
              </button>
            ))}
          </nav>

          {/* Vùng 3: 1 nút hành động chính + nút mở menu trên mobile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('minh-luan')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Hỏi Minh Luận</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-[#30251F] cursor-pointer"
              aria-label="Mở trình đơn điều hướng"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Trình đơn thả xuống trên di động */}
        {isMobileMenuOpen && (
          <nav className="md:hidden border-t border-[#D9CBB8] bg-[#FFFFFF] px-4 py-3 grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#30251F] text-[#F3EEE5]'
                      : 'bg-[#F3EEE5] text-[#30251F]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Khung thân chính: Menu bên (Desktop) + Vùng nội dung */}
      <div className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex gap-8 items-start">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-24 gap-6 no-print">
          <div className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#30251F] text-[#F3EEE5]'
                      : 'text-[#49372C] hover:bg-[#F3EEE5] hover:text-[#30251F]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#B58A4B]' : ''}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tóm tắt trạng thái phiên */}
          <div className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-4 space-y-3 text-xs">
            <p className="font-semibold text-[#30251F]">Hồ sơ phiên hiện tại</p>
            <div className="space-y-1.5 text-[#49372C]">
              <div className="flex justify-between">
                <span>Hoa Ấn (Vân tay)</span>
                <span className={hoaAn?.isAcceptable ? 'text-[#155B52] font-medium' : ''}>
                  {hoaAn?.isAcceptable ? hoaAn.patternGroup : 'Chưa quét'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Thủ Ấn (Chỉ tay)</span>
                <span className={thuAn?.isAcceptable ? 'text-[#155B52] font-medium' : ''}>
                  {thuAn?.isAcceptable ? 'Đã có báo cáo' : 'Chưa quét'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Diện Ấn (Khuôn mặt)</span>
                <span className={dienAn?.isAcceptable ? 'text-[#155B52] font-medium' : ''}>
                  {dienAn?.isAcceptable ? 'Đã có báo cáo' : 'Chưa quét'}
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-[#D9CBB8] text-[#49372C]">
              Lưu tạm trình duyệt: {saveTempEnabled ? 'Đang bật' : 'Đang tắt'}
            </div>
          </div>
        </aside>

        {/* Vùng nội dung chính */}
        <main className="flex-1 min-w-0 pb-16 md:pb-8">
          {activeTab === 'dai-cuong' && <DaiCuongPage onNavigate={navigateTo} />}

          {activeTab === 'hoa-an' && (
            <HoaAnPage
              result={hoaAn}
              onResultChange={setHoaAn}
              saveTempEnabled={saveTempEnabled}
              onToggleSaveTemp={setSaveTempEnabled}
              onClearSession={handleClearAllSession}
              onAskMinhLuan={handleOpenMinhLuanWithPrompt}
            />
          )}

          {activeTab === 'thu-an' && (
            <ThuAnPage
              result={thuAn}
              onResultChange={setThuAn}
              onAskMinhLuan={handleOpenMinhLuanWithPrompt}
            />
          )}

          {activeTab === 'dien-an' && (
            <DienAnPage
              result={dienAn}
              history={dienAnHistory}
              onResultCreated={handleDienAnCreated}
              onSelectHistory={setDienAn}
              onAskMinhLuan={handleOpenMinhLuanWithPrompt}
            />
          )}

          {activeTab === 'minh-luan' && (
            <div className="space-y-6">
              <header className="pb-4 border-b border-[#D9CBB8]">
                <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
                  Đối thoại cùng trợ lý AI
                </p>
                <h1 className="text-3xl sm:text-4xl font-semibold text-[#30251F] mt-1">
                  Minh Luận — Giải đáp Hoa Ấn, Thủ Ấn &amp; Diện Ấn
                </h1>
              </header>
              <MinhLuanChat
                messages={chatMessages}
                onMessagesChange={setChatMessages}
                contextSnapshot={sessionSnapshot}
                pendingPrompt={pendingPrompt}
                onConsumePendingPrompt={() => setPendingPrompt(null)}
              />
              <DisclaimerBanner compact />
            </div>
          )}

          {activeTab === 'cam-nang' && (
            <CamNangPage
              session={sessionSnapshot}
              saveTempEnabled={saveTempEnabled}
              onToggleSaveTemp={setSaveTempEnabled}
              onClearAllSession={handleClearAllSession}
            />
          )}
        </main>
      </div>

      {/* Footer gọn gàng */}
      <footer className="border-t border-[#D9CBB8] bg-[#FFFFFF]/60 py-5 px-4 sm:px-6 no-print">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#49372C]">
          <span>Minh Tướng Quán · Không gian tham khảo văn hóa Hoa Ấn, Thủ Ấn &amp; Diện Ấn</span>
          <span>Chỉ mang tính giáo dục, chiêm nghiệm và giải trí lành mạnh</span>
        </div>
      </footer>

      {/* Nút mở nhanh Minh Luận ở góc dưới bên phải */}
      {activeTab !== 'minh-luan' && (
        <div className="fixed bottom-5 right-5 z-40 no-print">
          <button
            type="button"
            onClick={() => setIsQuickDrawerOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#155B52] text-[#FFFFFF] shadow-lg hover:bg-[#114841] transition-colors cursor-pointer text-xs font-medium"
            aria-label="Mở nhanh trợ lý Minh Luận"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Minh Luận</span>
          </button>
        </div>
      )}

      {/* Ngăn kéo nổi Minh Luận */}
      {isQuickDrawerOpen && activeTab !== 'minh-luan' && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] sm:w-[440px] shadow-2xl rounded-xl no-print">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#30251F] text-[#F3EEE5] rounded-t-xl">
            <span className="font-display text-lg font-semibold">Đối thoại nhanh · Minh Luận</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsQuickDrawerOpen(false);
                  navigateTo('minh-luan');
                }}
                className="text-xs text-[#D9CBB8] hover:text-[#FFFFFF] cursor-pointer"
              >
                Mở toàn trang
              </button>
              <button
                type="button"
                onClick={() => setIsQuickDrawerOpen(false)}
                className="p-1 rounded hover:bg-[#49372C] cursor-pointer"
                aria-label="Đóng khung Minh Luận"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <MinhLuanChat
            compact
            messages={chatMessages}
            onMessagesChange={setChatMessages}
            contextSnapshot={sessionSnapshot}
            pendingPrompt={pendingPrompt}
            onConsumePendingPrompt={() => setPendingPrompt(null)}
          />
        </div>
      )}
    </div>
  );
}
