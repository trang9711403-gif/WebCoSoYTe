import prisma from '../prisma/client';

export async function createAuditLog(params: {
  userId?: string;
  entity: string;
  entityId: string;
  action: string;
  oldValues?: unknown;
  newValues?: unknown;
  ip?: string;
}) {
  return prisma.auditLog.create({
    data: {
      userId: params.userId,
      entity: params.entity,
      entityId: params.entityId,
      action: params.action,
      oldValues: params.oldValues as object | undefined,
      newValues: params.newValues as object | undefined,
      ip: params.ip,
    },
  });
}
