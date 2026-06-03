import prisma from '../../prisma/client';
import { AuthUser } from '../../types/express';
import { buildScopeFilter, getUserDistrictIds } from '../../middleware/scope';

export async function getAdminDashboard() {
  const [
    totalFacilities,
    approved,
    pendingReview,
    verified,
    missingCoords,
    withFieldPhoto,
    withMapillaryCoverage,
    withCoords,
    activeUsers,
    byStatus,
    recentFacilities,
  ] = await Promise.all([
    prisma.facility.count({ where: { deletedAt: null } }),
    prisma.facility.count({ where: { status: 'approved', deletedAt: null } }),
    prisma.facility.count({ where: { status: 'pending_review', deletedAt: null } }),
    prisma.facility.count({ where: { status: 'verified', deletedAt: null } }),
    prisma.facility.count({
      where: { deletedAt: null, OR: [{ latitude: null }, { longitude: null }] },
    }),
    prisma.facility.count({ where: { hasFieldPhoto: true, deletedAt: null } }),
    prisma.facility.count({ where: { mapillaryHasCoverage: true, deletedAt: null } }),
    prisma.facility.count({
      where: { deletedAt: null, latitude: { not: null }, longitude: { not: null } },
    }),
    prisma.user.count({ where: { status: 'active' } }),
    prisma.facility.groupBy({
      by: ['status'],
      where: { deletedAt: null },
      _count: true,
    }),
    prisma.facility.findMany({
      where: { deletedAt: null },
      take: 10,
      orderBy: { updatedAt: 'desc' },
      select: { id: true, name: true, status: true, updatedAt: true },
    }),
  ]);

  const mapillaryCoveragePercent = withCoords
    ? Math.round((withMapillaryCoverage / withCoords) * 100)
    : 0;

  return {
    kpis: {
      totalFacilities,
      approved,
      pendingReview,
      verified,
      missingCoords,
      withFieldPhoto,
      withMapillaryCoverage,
      mapillaryCoveragePercent,
      activeUsers,
    },
    charts: {
      byStatus: byStatus.map((s) => ({ status: s.status, count: s._count })),
    },
    recentFacilities,
  };
}

export async function getManagerDashboard(user: AuthUser) {
  const districtIds = getUserDistrictIds(user);
  const baseWhere = { deletedAt: null, districtId: { in: districtIds } };

  const [total, approved, pendingReview, needsRevision, byWard] = await Promise.all([
    prisma.facility.count({ where: baseWhere }),
    prisma.facility.count({ where: { ...baseWhere, status: 'approved' } }),
    prisma.facility.count({ where: { ...baseWhere, status: 'pending_review' } }),
    prisma.facility.count({ where: { ...baseWhere, status: 'needs_revision' } }),
    prisma.facility.groupBy({
      by: ['wardId'],
      where: baseWhere,
      _count: true,
    }),
  ]);

  const wards = await prisma.ward.findMany({ where: { id: { in: byWard.map((w) => w.wardId) } } });
  const wardMap = Object.fromEntries(wards.map((w) => [w.id, w.name]));

  return {
    kpis: { total, approved, pendingReview, needsRevision, progressPercent: total ? Math.round((approved / total) * 100) : 0 },
    charts: {
      byWard: byWard.map((w) => ({ ward: wardMap[w.wardId] || w.wardId, count: w._count })),
    },
  };
}

export async function getStaffDashboard(user: AuthUser) {
  const [needsRevision, drafts, pending, approvedThisMonth] = await Promise.all([
    prisma.facility.count({
      where: { createdById: user.id, status: 'needs_revision', deletedAt: null },
    }),
    prisma.facility.count({
      where: { createdById: user.id, status: 'draft', deletedAt: null },
    }),
    prisma.facility.count({
      where: {
        createdById: user.id,
        status: { in: ['pending_review', 'verified'] },
        deletedAt: null,
      },
    }),
    prisma.facility.count({
      where: {
        createdById: user.id,
        status: 'approved',
        approvedAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
    }),
  ]);

  return {
    kpis: { needsRevision, drafts, pending, approvedThisMonth },
    todo: await prisma.facility.findMany({
      where: {
        createdById: user.id,
        status: { in: ['needs_revision', 'draft'] },
        deletedAt: null,
      },
      take: 10,
      orderBy: { updatedAt: 'desc' },
      select: { id: true, name: true, status: true, revisionNote: true },
    }),
  };
}

export async function getReviewerDashboard(_user: AuthUser) {
  const now = new Date();
  const slaDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [queueCount, overdue, reviewedThisWeek, reviewStats] = await Promise.all([
    prisma.facility.count({ where: { status: 'pending_review', deletedAt: null } }),
    prisma.facility.count({
      where: {
        status: 'pending_review',
        deletedAt: null,
        submittedAt: { lt: slaDate },
      },
    }),
    prisma.facilityReview.count({
      where: { createdAt: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } },
    }),
    prisma.facilityReview.groupBy({
      by: ['action'],
      _count: true,
    }),
  ]);

  return {
    kpis: { queueCount, overdue, reviewedThisWeek },
    charts: {
      reviewStats: reviewStats.map((r) => ({ action: r.action, count: r._count })),
    },
    queue: await prisma.facility.findMany({
      where: { status: 'pending_review', deletedAt: null },
      take: 10,
      orderBy: { submittedAt: 'asc' },
      select: { id: true, name: true, submittedAt: true, districtId: true },
    }),
  };
}

export async function getDashboard(user: AuthUser) {
  switch (user.role) {
    case 'admin':
      return getAdminDashboard();
    case 'manager':
      return getManagerDashboard(user);
    case 'staff':
      return getStaffDashboard(user);
    case 'reviewer':
      return getReviewerDashboard(user);
    default:
      return {};
  }
}
