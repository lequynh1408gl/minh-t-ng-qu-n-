import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { AlertTriangle, RotateCcw, Send } from 'lucide-react';
import type { ChatMessage, SessionContextSnapshot } from '../../types/analysis';
import { askMinhLuan } from '../../services/minhLuanService';

interface MinhLuanChatProps {
  messages: ChatMessage[];
  onMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  contextSnapshot: SessionContextSnapshot;
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
  compact?: boolean;
}

export function MinhLuanChat({
  messages,
  onMessagesChange,
  contextSnapshot,
  pendingPrompt,
  onConsumePendingPrompt,
  compact = false,
}: MinhLuanChatProps) {
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeModules: string[] = [];
  if (contextSnapshot.hoaAn?.isAcceptable) activeModules.push('Hoa Ấn');
  if (contextSnapshot.thuAn?.isAcceptable) activeModules.push('Thủ Ấn');
  if (contextSnapshot.dienAn?.isAcceptable) activeModules.push('Diện Ấn');

  const quickPrompts = [
    ...(contextSnapshot.hoaAn?.isAcceptable
      ? [`Giải thích rõ hơn về nhóm ${contextSnapshot.hoaAn.patternGroup} của tôi`]
      : []),
    ...(contextSnapshot.thuAn?.isAcceptable
      ? ['Liên hệ giữa Sinh đạo, Trí đạo và Tâm đạo của tôi như thế nào?']
      : []),
    ...(contextSnapshot.dienAn?.isAcceptable
      ? ['Tam Đình và Ngũ Quan của tôi gợi ý điều gì về hướng phát triển?']
      : []),
    'Phân biệt Vân Cung, Vân Móc và Vân Xoáy theo góc nhìn hình thái và văn hóa',
    'Tam Đình trong Diện Ấn được đo và hiểu thế nào cho đúng?',
  ].slice(0, 4);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (textToSend: string, clearDraftOnSuccess: boolean) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    setIsLoading(true);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];

    try {
      const reply = await askMinhLuan({
        message: trimmed,
        history: messages,
        contextSnapshot,
      });

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: reply,
        createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };

      onMessagesChange([...nextHistory, botMsg]);
      if (clearDraftOnSuccess) {
        setDraft('');
      }
    } catch (err) {
      // Giữ nguyên nội dung đang gõ trong ô nhập nếu có lỗi
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Không thể nhận phản hồi từ Minh Luận. Nội dung bạn đang nhập vẫn được giữ nguyên.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim()) {
      const p = pendingPrompt;
      onConsumePendingPrompt?.();
      sendMessage(p, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(draft, true);
    }
  };

  const handleResetChat = () => {
    setErrorMsg(null);
    onMessagesChange([]);
  };

  return (
    <div
      className={`flex flex-col bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl overflow-hidden ${
        compact ? 'h-[520px]' : 'h-[calc(100vh-14rem)] min-h-[520px]'
      }`}
    >
      {/* Thanh ngữ cảnh & Tạo mới */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#F3EEE5] border-b border-[#D9CBB8] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#30251F]">Trợ lý Minh Luận</p>
          <p className="text-xs text-[#49372C] truncate">
            {activeModules.length > 0
              ? `Đang nhận ngữ cảnh từ: ${activeModules.join(' · ')}`
              : 'Chưa có dữ liệu quét trong phiên · Hỏi đáp kiến thức chung'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetChat}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#30251F] hover:border-[#B58A4B] transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Tạo hội thoại mới</span>
        </button>
      </div>

      {/* Vùng tin nhắn */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F3EEE5]/25">
        {messages.length === 0 ? (
          <div className="space-y-4 py-4">
            <div className="border border-[#D9CBB8] rounded-xl p-4 bg-[#FFFFFF] text-sm text-[#30251F] leading-relaxed space-y-2">
              <p className="font-semibold text-[#155B52]">Kính chào quý khách tại Minh Tướng Quán.</p>
              <p className="text-[#49372C]">
                Tôi là Minh Luận, sẵn sàng giải đáp thắc mắc về Hoa Ấn (vân tay), Thủ Ấn (chỉ
                tay), Diện Ấn (khuôn mặt) và đối chiếu dựa trên kết quả bạn vừa phân tích trong
                phiên.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#49372C]">Câu hỏi gợi ý bấm nhanh:</p>
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendMessage(q, false)}
                    className="text-left px-3 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs text-[#30251F] hover:border-[#B58A4B] hover:bg-[#F3EEE5] transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#30251F] text-[#F3EEE5]'
                    : 'bg-[#FFFFFF] border border-[#D9CBB8] text-[#30251F]'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="markdown-body text-sm leading-relaxed">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
                <p
                  className={`text-[11px] mt-1.5 ${
                    msg.role === 'user' ? 'text-[#D9CBB8]' : 'text-[#49372C]/70'
                  }`}
                >
                  {msg.createdAt}
                </p>
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl px-4 py-3 text-xs text-[#49372C]">
              Minh Luận đang tra cứu ngữ cảnh và soạn câu trả lời...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Câu hỏi gợi ý khi đã có hội thoại */}
      {messages.length > 0 && (
        <div className="px-4 py-2 border-t border-[#D9CBB8] bg-[#F3EEE5]/50 flex gap-2 overflow-x-auto">
          {quickPrompts.slice(0, 3).map((q) => (
            <button
              key={q}
              type="button"
              disabled={isLoading}
              onClick={() => sendMessage(q, false)}
              className="px-2.5 py-1 rounded-md border border-[#D9CBB8] bg-[#FFFFFF] text-xs text-[#49372C] hover:text-[#30251F] hover:border-[#B58A4B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Báo lỗi không làm mất chữ đang gõ */}
      {errorMsg && (
        <div className="px-4 py-2.5 bg-[#8A3B2C]/10 border-t border-[#8A3B2C]/30 flex items-start gap-2 text-xs text-[#30251F]">
          <AlertTriangle className="w-4 h-4 text-[#8A3B2C] shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Khung nhập liệu */}
      <div className="p-3 sm:p-4 border-t border-[#D9CBB8] bg-[#FFFFFF]">
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Nhập câu hỏi cho Minh Luận... (Enter để gửi, Shift + Enter để xuống dòng)"
            className="flex-1 resize-none rounded-lg border border-[#D9CBB8] bg-[#F3EEE5]/50 px-3.5 py-2.5 text-sm text-[#30251F] placeholder:text-[#49372C]/60 focus:outline-none focus:border-[#B58A4B]"
          />
          <button
            type="button"
            disabled={isLoading || !draft.trim()}
            onClick={() => sendMessage(draft, true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 h-[42px] rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Gửi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
