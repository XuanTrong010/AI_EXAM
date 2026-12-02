import type { ResearchReport } from '../types/domain';
import { formatOffsetMs, getEventTypeLabel, REVIEW_STATUS_LABELS } from './format';

/**
 * Chuyển giá trị sang ô CSV an toàn, chống công thức Excel (=, +, -, @).
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const sanitized = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

/**
 * Tạo nội dung CSV cho báo cáo thực nghiệm (chỉ chứa metadata kỹ thuật được phép, không dữ liệu cá nhân).
 */
export function buildReportCsv(report: ResearchReport): string {
  const header = [
    'session_id',
    'session_name',
    'data_mode',
    'model_name',
    'event_id',
    'event_type',
    'event_type_vi',
    'start_offset_ms',
    'start_offset_fmt',
    'end_offset_ms',
    'confidence',
    'review_status',
    'review_status_vi',
    'reviewer_note',
    'occurred_at_utc',
  ];

  const rows = report.events.map((ev) => [
    report.sessionId,
    report.sessionName,
    report.isMock ? 'MOCK_DEMO' : 'LIVE_BACKEND',
    report.modelName,
    ev.eventId,
    ev.eventType,
    getEventTypeLabel(ev.eventType),
    ev.startOffsetMs,
    formatOffsetMs(ev.startOffsetMs),
    ev.endOffsetMs,
    ev.confidence.toFixed(3),
    ev.reviewStatus,
    REVIEW_STATUS_LABELS[ev.reviewStatus],
    ev.reviewerNote,
    ev.occurredAt,
  ]);

  const lines = [header, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  // Thêm UTF-8 BOM để mở tiếng Việt chuẩn trên Microsoft Excel (Windows)
  return `\uFEFF${lines.join('\r\n')}`;
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
