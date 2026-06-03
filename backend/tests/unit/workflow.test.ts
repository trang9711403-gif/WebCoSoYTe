import {
  canSubmit,
  canReview,
  canApprove,
  reviewActionToStatus,
  isEditableByStaff,
} from '../../src/utils/workflow';

describe('workflow utils', () => {
  it('canSubmit from draft and needs_revision', () => {
    expect(canSubmit('draft')).toBe(true);
    expect(canSubmit('needs_revision')).toBe(true);
    expect(canSubmit('approved')).toBe(false);
  });

  it('canReview only pending_review', () => {
    expect(canReview('pending_review')).toBe(true);
    expect(canReview('draft')).toBe(false);
  });

  it('canApprove only verified', () => {
    expect(canApprove('verified')).toBe(true);
    expect(canApprove('pending_review')).toBe(false);
  });

  it('reviewActionToStatus maps correctly', () => {
    expect(reviewActionToStatus('verified')).toBe('verified');
    expect(reviewActionToStatus('needs_revision')).toBe('needs_revision');
    expect(reviewActionToStatus('rejected')).toBe('rejected');
  });

  it('isEditableByStaff', () => {
    expect(isEditableByStaff('draft')).toBe(true);
    expect(isEditableByStaff('approved')).toBe(false);
  });
});
