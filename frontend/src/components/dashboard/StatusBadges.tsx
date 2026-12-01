import type { ReviewStatus, SessionStatus } from '../../types/domain';
import { REVIEW_STATUS_LABELS, SESSION_STATUS_LABELS } from '../../utils/format';
import { Badge, type BadgeVariant } from '../ui/Badge';

const SESSION_BADGE_MAP: Record<SessionStatus, BadgeVariant> = {
  active: 'success',
  completed: 'info',
  stopped: 'neutral',
  error: 'danger',
};

const REVIEW_BADGE_MAP: Record<ReviewStatus, BadgeVariant> = {
  unreviewed: 'warning',
  confirmed_observation: 'success',
  dismissed: 'neutral',
  uncertain: 'info',
};

export function SessionStatusBadge({ status }: { status: SessionStatus }) {
  return <Badge variant={SESSION_BADGE_MAP[status]}>{SESSION_STATUS_LABELS[status]}</Badge>;
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return <Badge variant={REVIEW_BADGE_MAP[status]}>{REVIEW_STATUS_LABELS[status]}</Badge>;
}
