import type { ObservationEventType, ReviewStatus, SessionStatus } from '../types/domain';

export const EVENT_TYPE_LABELS: Record<ObservationEventType, string> = {
  phone_visible: 'Phát hiện vật thể dạng điện thoại',
  object_near_desk: 'Vật thể gần khu vực bàn',
  head_turn_sustained: 'Hướng đầu xoay kéo dài',
  hand_occlusion_region: 'Vùng tay bị che khuất',
  multiple_persons_in_frame: 'Nhiều người trong khung hình',
  unknown: 'Thiếu dữ liệu quan sát',
};

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  unreviewed: 'Chưa xem xét',
  confirmed_observation: 'Đã xem xét',
  dismissed: 'Bỏ qua',
  uncertain: 'Cần kiểm tra thêm',
};

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  active: 'Đang hoạt động',
  completed: 'Đã hoàn thành',
  stopped: 'Đã dừng',
  error: 'Lỗi xử lý',
};

/**
 * Định dạng offset_ms trong video thành chuỗi mm:ss.S (ví dụ: 01:12.4).
 */
export function formatOffsetMs(offsetMs: number): string {
  const safe = Math.max(0, Math.round(offsetMs));
  const totalSeconds = Math.floor(safe / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((safe % 1000) / 100);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
}

/**
 * Định dạng mốc thời gian ISO 8601 sang định dạng đọc được theo tiếng Việt.
 */
export function formatIsoDateTime(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatConfidence(confidence: number): string {
  return `${(Math.max(0, Math.min(1, confidence)) * 100).toFixed(1)}%`;
}

export function formatMetric(value: number | null | undefined, unit = '', decimals = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Chưa có dữ liệu';
  }
  return `${value.toFixed(decimals)}${unit ? ` ${unit}` : ''}`;
}
