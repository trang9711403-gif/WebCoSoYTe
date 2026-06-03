import type { Role } from '@/shared/types';

const ROLE_HOME: Record<Role, string> = {
  admin: '/admin',
  manager: '/manager',
  staff: '/staff',
  reviewer: '/reviewer',
};

export function getRoleHomePath(role: Role): string {
  return ROLE_HOME[role];
}

export function canAccessRole(userRole: Role, allowedRoles: Role[]): boolean {
  if (userRole === 'admin') return true;
  return allowedRoles.includes(userRole);
}

export function getRoleLabel(role: Role): string {
  const labels: Record<Role, string> = {
    admin: 'Quản trị viên',
    manager: 'Quản lý',
    staff: 'Nhân viên',
    reviewer: 'Thẩm định viên',
  };
  return labels[role];
}
