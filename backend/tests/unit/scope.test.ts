import {
  getUserDistrictIds,
  userHasDistrictAccess,
  buildScopeFilter,
  canEditFacility,
  canDeleteFacility,
} from '../../src/middleware/scope';
import { AuthUser } from '../../src/types/express';

const staffUser: AuthUser = {
  id: 'staff-1',
  email: 'staff@test.vn',
  role: 'staff',
  fullName: 'Staff',
  scopes: [{ districtId: 'district-1', wardId: null }],
};

const adminUser: AuthUser = {
  id: 'admin-1',
  email: 'admin@test.vn',
  role: 'admin',
  fullName: 'Admin',
  scopes: [],
};

describe('scope utils', () => {
  it('getUserDistrictIds returns unique districts', () => {
    expect(getUserDistrictIds(staffUser)).toEqual(['district-1']);
  });

  it('admin has district access everywhere', () => {
    expect(userHasDistrictAccess(adminUser, 'any-district')).toBe(true);
  });

  it('staff has access only in scope', () => {
    expect(userHasDistrictAccess(staffUser, 'district-1')).toBe(true);
    expect(userHasDistrictAccess(staffUser, 'district-2')).toBe(false);
  });

  it('buildScopeFilter for admin returns empty', () => {
    expect(buildScopeFilter(adminUser)).toEqual({});
  });

  it('buildScopeFilter for staff returns district in', () => {
    expect(buildScopeFilter(staffUser)).toEqual({ districtId: { in: ['district-1'] } });
  });

  it('canEditFacility for staff on draft own record', () => {
    expect(
      canEditFacility(staffUser, {
        status: 'draft',
        createdById: 'staff-1',
        districtId: 'district-1',
      })
    ).toBe(true);
  });

  it('canEditFacility for staff on approved', () => {
    expect(
      canEditFacility(staffUser, {
        status: 'approved',
        createdById: 'staff-1',
        districtId: 'district-1',
      })
    ).toBe(false);
  });

  it('canDeleteFacility manager in scope', () => {
    const manager: AuthUser = { ...staffUser, role: 'manager' };
    expect(canDeleteFacility(manager, { districtId: 'district-1' })).toBe(true);
  });
});
