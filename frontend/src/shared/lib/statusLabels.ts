export const STATUS_LABELS: Record<string, string> = {
  draft: 'Bản nháp',
  pending_review: 'Chờ thẩm định',
  needs_revision: 'Cần chỉnh sửa',
  verified: 'Đã xác minh',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
  inactive: 'Ngưng hoạt động',
};

export function getStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: 'bg-outline/10 text-on-surface-variant uppercase tracking-wider text-[10px] font-bold',
    pending_review: 'bg-pending/10 text-warning uppercase tracking-wider text-[10px] font-bold',
    needs_revision: 'bg-orange-100 text-orange-700 uppercase tracking-wider text-[10px] font-bold',
    verified: 'bg-secondary/10 text-secondary uppercase tracking-wider text-[10px] font-bold',
    approved: 'bg-tertiary/10 text-tertiary uppercase tracking-wider text-[10px] font-bold',
    rejected: 'bg-error/10 text-error uppercase tracking-wider text-[10px] font-bold',
    inactive: 'bg-surface-container text-on-surface-variant uppercase tracking-wider text-[10px] font-bold',
  };
  return colors[status] ?? 'bg-surface-container text-on-surface-variant';
}
