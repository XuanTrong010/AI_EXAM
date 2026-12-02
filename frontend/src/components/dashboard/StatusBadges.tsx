import type { PreviewStatus, ReviewStatus, SessionStatus } from '../../types/domain';
import { REVIEW_STATUS_LABELS, SESSION_STATUS_LABELS } from '../../utils/format';
import { Badge, type BadgeVariant } from '../ui/Badge';

const SESSION_BADGE_MAP: Record<SessionStatus, BadgeVariant> = {
  created: 'neutral',
  starting: 'info',
  running: 'success',
  stopping: 'warning',
  completed: 'info',
  failed: 'danger',
};

const PREVIEW_BADGE_MAP: Record<PreviewStatus, BadgeVariant> = {
  starting: 'info',
  running: 'success',
  stopping: 'warning',
  completed: 'neutral',
  failed: 'danger',
};

const PREVIEW_LABELS: Record<PreviewStatus, string> = {
  starting: 'Đang khởi động preview',
  running: 'Đang xem trước',
  stopping: 'Đang dừng preview',
  completed: 'Đã dừng preview',
  failed: 'Lỗi preview',
};

const REVIEW_BADGE_MAP: Record<ReviewStatus, BadgeVariant> = {
  unreviewed: 'warning',
  confirmed_observation: 'success',
  dismissed: 'neutral',
  uncertain: 'info',
};

export function SessionStatusBadge({ status }: { status: SessionStatus }) {
  return (
    <Badge variant={SESSION_BADGE_MAP[status] ?? 'neutral'}>
      {SESSION_STATUS_LABELS[status] ?? status}
    </Badge>
  );
}

export function PreviewStatusBadge({ status }: { status: PreviewStatus }) {
  return (
    <Badge variant={PREVIEW_BADGE_MAP[status] ?? 'neutral'}>
      {PREVIEW_LABELS[status] ?? status}
    </Badge>
  );
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return <Badge variant={REVIEW_BADGE_MAP[status]}>{REVIEW_STATUS_LABELS[status]}</Badge>;
}
