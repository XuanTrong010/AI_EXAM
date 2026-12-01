import { useEffect, useRef, useState } from 'react';
import { POSE_SKELETON_CONNECTIONS } from '../../services/mock/mockData';
import type { DetectionBox, OverlaySettings, PoseKeypoint } from '../../types/domain';
import { formatConfidence } from '../../utils/format';

interface VideoOverlayProps {
  detections: DetectionBox[];
  poseKeypoints: PoseKeypoint[];
  fps: number;
  latencyMs: number;
  confidenceThreshold: number;
  overlays: OverlaySettings;
  isMock: boolean;
}

const BOX_COLORS: Record<DetectionBox['category'], { stroke: string; bg: string }> = {
  device: { stroke: '#f59e0b', bg: 'rgba(245, 158, 11, 0.92)' },
  person: { stroke: '#3b82f6', bg: 'rgba(37, 99, 235, 0.92)' },
  object: { stroke: '#10b981', bg: 'rgba(16, 185, 129, 0.92)' },
};

/**
 * Thành phần Video Overlay độc lập hoàn toàn với Video Player.
 * Sử dụng ResizeObserver để quy đổi tọa độ chuẩn hóa [0..1] sang kích thước pixel thực tế
 * nên Bounding Box và Pose Skeleton luôn chính xác khi thay đổi kích thước cửa sổ.
 */
export function VideoOverlay({
  detections,
  poseKeypoints,
  fps,
  latencyMs,
  confidenceThreshold,
  overlays,
  isMock,
}: VideoOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 640, height: 360 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const visibleDetections = detections.filter((box) => box.confidence >= confidenceThreshold);
  const keypointMap = new Map(poseKeypoints.map((kp) => [kp.id, kp]));

  return (
    <div
      ref={containerRef}
      data-testid="video-overlay"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <svg
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        className="h-full w-full"
        aria-label="Lớp hiển thị Bounding Box và Pose Skeleton"
      >
        {/* Lớp Pose Skeleton (chỉ hiển thị khi bật tùy chọn) */}
        {overlays.showPoseLandmark && (
          <g data-testid="pose-skeleton-layer">
            {POSE_SKELETON_CONNECTIONS.map((conn) => {
              const from = keypointMap.get(conn.from);
              const to = keypointMap.get(conn.to);
              if (!from || !to || from.visibility < 0.4 || to.visibility < 0.4) return null;
              return (
                <line
                  key={`${conn.from}-${conn.to}`}
                  x1={from.x * size.width}
                  y1={from.y * size.height}
                  x2={to.x * size.width}
                  y2={to.y * size.height}
                  stroke="#38bdf8"
                  strokeWidth={2}
                  strokeOpacity={0.85}
                />
              );
            })}
            {poseKeypoints.map((kp) =>
              kp.visibility >= 0.4 ? (
                <circle
                  key={kp.id}
                  cx={kp.x * size.width}
                  cy={kp.y * size.height}
                  r={3.5}
                  fill="#0ea5e9"
                  stroke="#ffffff"
                  strokeWidth={1.2}
                />
              ) : null,
            )}
          </g>
        )}

        {/* Lớp Bounding Box */}
        {overlays.showBoundingBox && (
          <g data-testid="bounding-box-layer">
            {visibleDetections.map((box) => {
              const x = box.x * size.width;
              const y = box.y * size.height;
              const w = box.width * size.width;
              const h = box.height * size.height;
              const colors = BOX_COLORS[box.category];
              const labelText = `${box.displayLabel} ${formatConfidence(box.confidence)}`;
              const labelWidth = Math.min(size.width - x, Math.max(105, labelText.length * 6.8 + 14));
              const labelY = y > 24 ? y - 22 : y + 4;

              return (
                <g key={box.id} data-testid={`bbox-${box.id}`}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={4}
                    fill="none"
                    stroke={colors.stroke}
                    strokeWidth={2}
                  />
                  {overlays.showLabelsAndConfidence && (
                    <g>
                      <rect
                        x={x}
                        y={labelY}
                        width={labelWidth}
                        height={20}
                        rx={4}
                        fill={colors.bg}
                      />
                      <text
                        x={x + 6}
                        y={labelY + 13.5}
                        fill="#ffffff"
                        fontSize="11"
                        fontWeight="600"
                        fontFamily="Inter, Segoe UI, sans-serif"
                      >
                        {labelText}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {/* HUD FPS / Latency góc trên trái */}
      {(overlays.showFps || overlays.showLatency) && (
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-950/75 px-2.5 py-1.5 font-mono text-[11px] text-slate-100 backdrop-blur-xs">
          {overlays.showFps && <span>{fps.toFixed(1)} FPS</span>}
          {overlays.showFps && overlays.showLatency && <span className="text-slate-400">•</span>}
          {overlays.showLatency && <span>{latencyMs.toFixed(1)} ms</span>}
          {isMock && (
            <>
              <span className="text-slate-400">•</span>
              <span className="text-violet-300">MOCK OVERLAY</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
