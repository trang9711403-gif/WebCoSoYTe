import { FacilityStatus, ReviewAction } from '@prisma/client';

const SUBMIT_FROM: FacilityStatus[] = ['draft', 'needs_revision'];
const REVIEW_FROM: FacilityStatus[] = ['pending_review'];
const APPROVE_FROM: FacilityStatus[] = ['verified'];

export function canSubmit(status: FacilityStatus): boolean {
  return SUBMIT_FROM.includes(status);
}

export function canReview(status: FacilityStatus): boolean {
  return REVIEW_FROM.includes(status);
}

export function canApprove(status: FacilityStatus): boolean {
  return APPROVE_FROM.includes(status);
}

export function reviewActionToStatus(action: ReviewAction): FacilityStatus {
  const map: Record<ReviewAction, FacilityStatus> = {
    verified: 'verified',
    needs_revision: 'needs_revision',
    rejected: 'rejected',
  };
  return map[action];
}

export function isEditableByStaff(status: FacilityStatus): boolean {
  return ['draft', 'needs_revision'].includes(status);
}
