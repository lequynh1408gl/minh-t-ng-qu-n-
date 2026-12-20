import { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X } from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  mode: 'thu-an' | 'dien-an';
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
}

export function CameraCaptureModal({
  isOpen,
  mode,
  onClose,
  onCapture,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>(
    mode === 'dien-an' ? 'user' : 'environment'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setFacingMode(mode === 'dien-an' ? 'user' : 'environment');
  }, [mode]);

  useEffect(() => {
    if (!isOpen) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setIsReady(false);
      return;
    }

    let cancelled = false;

    async function startCamera() {
      setErrorMsg(null);
      setIsReady(false);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setErrorMsg(
          'Trình duyệt hoặc thiết bị hiện tại không hỗ trợ mở máy ảnh trực tiếp. Vui lòng dùng tính năng tải ảnh lên.'
        );
        return;
      }

      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setIsReady(true);
        }
      } catch {
        setErrorMsg(
          'Không thể truy cập máy ảnh. Hãy cấp quyền máy ảnh cho trình duyệt hoặc chọn tải ảnh có sẵn từ thiết bị.'
        );
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, facingMode]);

  if (!isOpen) return null;

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !isReady) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 960;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    onCapture(dataUrl);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#30251F]/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'thu-an' ? 'Chụp ảnh lòng bàn tay' : 'Chụp ảnh khuôn mặt'}
    >
      <div className="w-full max-w-xl bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D9CBB8] bg-[#F3EEE5]">
          <div>
            <h3 className="text-xl font-semibold text-[#30251F]">
              {mode === 'thu-an' ? 'Chụp ảnh lòng bàn tay' : 'Chụp ảnh khuôn mặt chính diện'}
            </h3>
            <p className="text-xs text-[#49372C] mt-0.5">
              {mode === 'thu-an'
                ? 'Mở phẳng lòng bàn tay dưới ánh sáng đều, không bị bóng đổ.'
                : 'Nhìn thẳng vào ống kính, giữ gương mặt cân đối và đủ sáng.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#49372C] hover:bg-[#D9CBB8]/40 transition-colors cursor-pointer"
            aria-label="Đóng cửa sổ máy ảnh"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative bg-[#30251F] aspect-[4/3] flex items-center justify-center overflow-hidden">
          {errorMsg ? (
            <div className="p-6 text-center max-w-md">
              <p className="text-sm text-[#F3EEE5] leading-relaxed">{errorMsg}</p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover ${facingMode === 'user' ? '-scale-x-100' : ''}`}
              />
              {/* Khung căn chỉnh thị giác */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {mode === 'dien-an' ? (
                  <div className="w-48 h-64 sm:w-56 sm:h-72 border-2 border-dashed border-[#B58A4B]/80 rounded-[48%]" />
                ) : (
                  <div className="w-56 h-72 sm:w-64 sm:h-80 border-2 border-dashed border-[#B58A4B]/80 rounded-2xl" />
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-[#F3EEE5] border-t border-[#D9CBB8]">
          <button
            type="button"
            onClick={() => setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'))}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#30251F] hover:bg-[#F3EEE5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Đổi ống kính</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#D9CBB8] bg-[#FFFFFF] text-xs font-medium text-[#49372C] hover:bg-[#F3EEE5] transition-colors cursor-pointer whitespace-nowrap"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              disabled={!isReady || Boolean(errorMsg)}
              onClick={handleCapture}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#155B52] text-xs font-medium text-[#FFFFFF] hover:bg-[#114841] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              <span>Chụp ảnh</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
