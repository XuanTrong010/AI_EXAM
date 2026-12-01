import { useEffect, useRef } from 'react';
import { formatOffsetMs } from '../../utils/format';

/**
 * Trình dựng cảnh diễn tập phòng thi tổng hợp trên HTML5 Canvas.
 * Chỉ dùng đồ họa vector tổng hợp để kiểm thử Video Overlay ở Mock Mode — không dùng ảnh/video cá nhân thật.
 */
export function SyntheticExamCanvas({
  offsetMs,
  isPlaying,
}: {
  offsetMs: number;
  isPlaying: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const sec = (offsetMs % 60000) / 1000;
    const swayX = Math.sin(sec * 0.7) * 0.025 * w;
    const headTurnX = Math.sin(sec * 0.45) * 0.032 * w;
    const phoneVisible = (sec >= 4 && sec <= 12) || (sec >= 24 && sec <= 36) || (sec >= 44 && sec <= 54);
    const deskObjectVisible = sec >= 14 && sec <= 28;

    // Nền phòng học diễn tập trung tính
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Lưới tường mờ
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Bảng phòng học giả lập phía sau
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w * 0.12, h * 0.08, w * 0.76, h * 0.24);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(w * 0.12, h * 0.08, w * 0.76, h * 0.24);

    // Hình bóng người diễn tập ẩn danh (silhouette, không gương mặt/danh tính)
    const cx = w * 0.5 + swayX;
    ctx.fillStyle = '#334155';
    // Thân
    ctx.beginPath();
    ctx.roundRect(cx - w * 0.12, h * 0.4, w * 0.24, h * 0.34, 24);
    ctx.fill();
    // Đầu
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(cx + headTurnX * 0.5, h * 0.27, w * 0.062, 0, Math.PI * 2);
    ctx.fill();

    // Mặt bàn diễn tập
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w * 0.08, h * 0.65, w * 0.84, h * 0.27);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.08, h * 0.65, w * 0.84, h * 0.27);

    // Tờ giấy làm bài mẫu
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(w * 0.38, h * 0.68, w * 0.2, h * 0.16);
    ctx.fillStyle = '#94a3b8';
    for (let row = 0; row < 4; row += 1) {
      ctx.fillRect(w * 0.4, h * 0.71 + row * 12, w * 0.15, 3);
    }

    // Sổ tay / vật dụng bàn mẫu
    if (deskObjectVisible) {
      ctx.fillStyle = '#065f46';
      ctx.fillRect(w * 0.2, h * 0.68, w * 0.1, h * 0.1);
    }

    // Điện thoại mẫu tổng hợp
    if (phoneVisible) {
      const px = (0.66 + Math.sin(sec * 0.9) * 0.015) * w;
      const py = h * 0.64;
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, w * 0.07, h * 0.12, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 6, py + 8, w * 0.07 - 12, h * 0.12 - 18);
    }

    // Nhãn góc dưới phải xác nhận cảnh tổng hợp
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(w - 275, h - 34, 263, 24);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(
      `SIMULATED SCENE • ${formatOffsetMs(offsetMs)} • ${isPlaying ? 'PLAY' : 'PAUSE'}`,
      w - 266,
      h - 18,
    );
  }, [offsetMs, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      width={960}
      height={540}
      aria-label="Khung hình video diễn tập tổng hợp"
      className="h-full w-full object-contain"
    />
  );
}
