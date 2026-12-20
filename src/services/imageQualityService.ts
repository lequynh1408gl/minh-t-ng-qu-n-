import type { ImageQualityReport } from '../types/analysis';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateUploadFile(file: File): { ok: boolean; error?: string } {
  const mime = file.type.toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const validExt = ['png', 'jpg', 'jpeg'].includes(ext);

  if (!ALLOWED_TYPES.includes(mime) && !validExt) {
    return {
      ok: false,
      error: 'Định dạng ảnh chưa hợp lệ. Vui lòng chọn tệp PNG, JPG hoặc JPEG.',
    };
  }
  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      error: 'Dung lượng ảnh vượt quá giới hạn 10 MB. Vui lòng chọn ảnh nhẹ hơn.',
    };
  }
  return { ok: true };
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu ảnh.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc tệp ảnh từ thiết bị.'));
    reader.readAsDataURL(file);
  });
}

export async function urlToDataUrl(url: string): Promise<{ dataUrl: string; mimeType: string }> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Không thể tải ảnh mẫu.');
  }
  const blob = await res.blob();
  const mimeType = blob.type || 'image/jpeg';
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Lỗi chuyển đổi ảnh mẫu.'));
    reader.readAsDataURL(blob);
  });
  return { dataUrl, mimeType };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể giải mã hình ảnh.'));
    img.src = src;
  });
}

/**
 * Kiểm tra độ phân giải, độ sáng, độ tương phản và độ nét (Laplacian variance)
 * trên canvas trước khi gửi phân tích.
 */
export async function assessImageQuality(
  dataUrl: string,
  mode: 'hoa-an' | 'thu-an' | 'dien-an'
): Promise<ImageQualityReport> {
  const img = await loadImage(dataUrl);
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  const sampleWidth = 280;
  const scale = sampleWidth / Math.max(origW, 1);
  const sampleHeight = Math.max(60, Math.round(origH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = sampleWidth;
  canvas.height = sampleHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      isValidFile: true,
      isAcceptable: false,
      width: origW,
      height: origH,
      brightness: 0,
      contrast: 0,
      sharpness: 0,
      issues: ['Trình duyệt không hỗ trợ bộ xử lý ảnh Canvas.'],
      summary: 'Không thể kiểm tra chất lượng ảnh.',
    };
  }

  ctx.drawImage(img, 0, 0, sampleWidth, sampleHeight);
  const { data } = ctx.getImageData(0, 0, sampleWidth, sampleHeight);

  const pixelCount = sampleWidth * sampleHeight;
  const gray = new Float32Array(pixelCount);
  let sum = 0;

  for (let i = 0; i < pixelCount; i++) {
    const idx = i * 4;
    const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    gray[i] = lum;
    sum += lum;
  }

  const mean = sum / pixelCount;
  let varianceSum = 0;
  for (let i = 0; i < pixelCount; i++) {
    const diff = gray[i] - mean;
    varianceSum += diff * diff;
  }
  const contrast = Math.sqrt(varianceSum / pixelCount);

  // Laplacian variance on center region (avoid background edges)
  const xStart = Math.floor(sampleWidth * 0.15);
  const xEnd = Math.floor(sampleWidth * 0.85);
  const yStart = Math.floor(sampleHeight * 0.15);
  const yEnd = Math.floor(sampleHeight * 0.85);

  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;

  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const idx = y * sampleWidth + x;
      const lap =
        gray[idx - 1] +
        gray[idx + 1] +
        gray[idx - sampleWidth] +
        gray[idx + sampleWidth] -
        4 * gray[idx];
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount++;
    }
  }

  const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
  const sharpness = lapCount > 0 ? lapSqSum / lapCount - lapMean * lapMean : 0;

  const issues: string[] = [];

  if (origW < 160 || origH < 160) {
    issues.push('Độ phân giải ảnh quá thấp (khuyến nghị tối thiểu 480 × 480 px).');
  }
  if (mean < 28) {
    issues.push('Ảnh hơi tối, thiếu ánh sáng để quan sát rõ chi tiết.');
  } else if (mean > 240) {
    issues.push('Ảnh hơi chói sáng hoặc lóa, có thể làm giảm độ nét.');
  }
  if (contrast < 10) {
    issues.push('Độ tương phản thấp, các đường nét hơi hòa lẫn vào nền.');
  }

  const minSharpness = mode === 'hoa-an' ? 14 : 8;
  if (sharpness < minSharpness) {
    issues.push(
      mode === 'hoa-an'
        ? 'Đường vân trong ảnh hơi mềm hoặc mờ nhẹ. Bạn có thể bấm tăng tương phản, chụp lại gần hơn, hoặc vẫn thử phân tích.'
        : 'Ảnh hơi mềm nét. Bạn có thể chụp lại nơi đủ sáng hoặc vẫn tiếp tục để hệ thống kiểm tra chi tiết.'
    );
  }

  const isAcceptable = issues.length === 0;
  const summary = isAcceptable
    ? `Đạt chuẩn quan sát (${origW}×${origH} px · Độ nét ${Math.round(sharpness)} · Độ sáng ${Math.round(mean)}).`
    : `${issues[0]} (${origW}×${origH} px · Độ nét ${Math.round(sharpness)} · Độ sáng ${Math.round(mean)})`;

  return {
    isValidFile: true,
    isAcceptable,
    width: origW,
    height: origH,
    brightness: Math.round(mean),
    contrast: Math.round(contrast),
    sharpness: Math.round(sharpness),
    issues,
    summary,
  };
}

/**
 * Tạo phiên bản tăng tương phản & sắc nét nhẹ cho ảnh (hữu ích với ảnh vân tay / chỉ tay)
 */
export async function enhanceImageContrast(dataUrl: string): Promise<string> {
  const img = await loadImage(dataUrl);
  const maxDim = 1280;
  const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * ratio);
  const h = Math.round(img.naturalHeight * ratio);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;

  ctx.filter = 'contrast(1.42) brightness(1.04) saturate(0.85)';
  ctx.drawImage(img, 0, 0, w, h);

  return canvas.toDataURL('image/jpeg', 0.92);
}

/**
 * Chuẩn hóa kích thước ảnh trước khi gửi API để truyền tải nhanh và ổn định.
 */
export async function prepareImageForApi(
  dataUrl: string,
  enhanced = false
): Promise<{ base64: string; mimeType: string }> {
  const source = enhanced ? await enhanceImageContrast(dataUrl) : dataUrl;
  const img = await loadImage(source);
  const maxDim = 1200;
  const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * ratio);
  const h = Math.round(img.naturalHeight * ratio);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const [, b64 = ''] = source.split(',');
    return { base64: b64, mimeType: 'image/jpeg' };
  }
  ctx.drawImage(img, 0, 0, w, h);
  const out = canvas.toDataURL('image/jpeg', 0.9);
  const [, base64 = ''] = out.split(',');
  return { base64, mimeType: 'image/jpeg' };
}
