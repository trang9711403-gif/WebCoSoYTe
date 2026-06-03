import { describe, it, expect } from 'vitest';
import { getRoleHomePath, canAccessRole, getRoleLabel } from './roleRedirect';

describe('roleRedirect', () => {
  it('returns correct home path per role', () => {
    expect(getRoleHomePath('admin')).toBe('/admin');
    expect(getRoleHomePath('manager')).toBe('/manager');
    expect(getRoleHomePath('staff')).toBe('/staff');
    expect(getRoleHomePath('reviewer')).toBe('/reviewer');
  });

  it('admin can access all roles', () => {
    expect(canAccessRole('admin', ['staff'])).toBe(true);
    expect(canAccessRole('admin', ['reviewer'])).toBe(true);
  });

  it('non-admin can only access allowed roles', () => {
    expect(canAccessRole('staff', ['staff'])).toBe(true);
    expect(canAccessRole('staff', ['admin'])).toBe(false);
    expect(canAccessRole('reviewer', ['manager'])).toBe(false);
  });

  it('returns Vietnamese role labels', () => {
    expect(getRoleLabel('admin')).toBe('Quản trị viên');
    expect(getRoleLabel('staff')).toBe('Nhân viên');
  });
});
