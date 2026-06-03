import type { Role } from '@/shared/types';

export interface DashboardNavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

export const DASHBOARD_NAV: Record<Role, DashboardNavItem[]> = {
  admin: [
    { to: '/admin', label: 'Bảng điều khiển', icon: 'dashboard', end: true },
    { to: '/admin/facilities', label: 'Cơ sở y tế', icon: 'local_hospital' },
    { to: '/admin/users', label: 'Nhân sự', icon: 'group' },
    { to: '/admin/reports', label: 'Báo cáo thống kê', icon: 'analytics' },
    { to: '/admin/approvals', label: 'Duyệt hồ sơ', icon: 'fact_check' },
    { to: '/admin/audit', label: 'Nhật ký hệ thống', icon: 'history' },
  ],
  manager: [
    { to: '/manager', label: 'Bảng điều khiển', icon: 'dashboard', end: true },
    { to: '/manager/facilities', label: 'Cơ sở y tế', icon: 'local_hospital' },
    { to: '/manager/approvals', label: 'Duyệt hồ sơ', icon: 'fact_check' },
    { to: '/manager/reports', label: 'Báo cáo khu vực', icon: 'analytics' },
  ],
  staff: [
    { to: '/staff', label: 'Bảng điều khiển', icon: 'dashboard', end: true },
    { to: '/staff/facilities', label: 'Cơ sở của tôi', icon: 'local_hospital' },
    { to: '/staff/wizard', label: 'Thêm cơ sở mới', icon: 'add_business' },
  ],
  reviewer: [
    { to: '/reviewer', label: 'Bảng điều khiển', icon: 'dashboard', end: true },
    { to: '/reviewer/queue', label: 'Duyệt hồ sơ', icon: 'fact_check' },
  ],
};

export const DASHBOARD_SUBTITLE: Record<Role, string> = {
  admin: 'Quản trị viên',
  manager: 'Quản lý khu vực',
  staff: 'Cán bộ y tế',
  reviewer: 'Thẩm định viên',
};
