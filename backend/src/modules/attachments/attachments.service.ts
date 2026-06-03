import fs from 'fs';
import path from 'path';
import { AttachmentType } from '@prisma/client';
import prisma from '../../prisma/client';
import { AuthUser } from '../../types/express';
import { assertFacilityAccess, canDeleteFacility } from '../../middleware/scope';
import { createAuditLog } from '../../utils/audit';
import { ForbiddenError, NotFoundError } from '../../utils/errors';
import { config } from '../../config';

export async function listAttachments(user: AuthUser, facilityId: string) {
  await assertFacilityAccess(user, facilityId);
  return prisma.facilityAttachment.findMany({
    where: { facilityId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function uploadAttachment(
  user: AuthUser,
  facilityId: string,
  file: Express.Multer.File,
  meta: {
    type: AttachmentType;
    capturedLat?: number;
    capturedLng?: number;
    capturedAt?: string;
  }
) {
  const facility = await assertFacilityAccess(user, facilityId);

  const attachment = await prisma.facilityAttachment.create({
    data: {
      facilityId,
      type: meta.type,
      filePath: file.filename,
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      capturedLat: meta.capturedLat,
      capturedLng: meta.capturedLng,
      capturedAt: meta.capturedAt ? new Date(meta.capturedAt) : new Date(),
      uploadedById: user.id,
    },
  });

  await prisma.facility.update({
    where: { id: facilityId },
    data: { hasFieldPhoto: true, updatedById: user.id },
  });

  await createAuditLog({
    userId: user.id,
    entity: 'facility_attachment',
    entityId: attachment.id,
    action: 'upload',
    newValues: { facilityId, type: meta.type },
  });

  return attachment;
}

export async function deleteAttachment(user: AuthUser, facilityId: string, attachmentId: string) {
  const facility = await assertFacilityAccess(user, facilityId);
  const attachment = await prisma.facilityAttachment.findFirst({
    where: { id: attachmentId, facilityId },
  });
  if (!attachment) throw new NotFoundError('Attachment not found');

  const canDelete =
    user.role === 'admin' ||
    user.role === 'manager' ||
    attachment.uploadedById === user.id;

  if (!canDelete && !canDeleteFacility(user, facility)) {
    throw new ForbiddenError('Cannot delete attachment');
  }

  const filePath = path.join(config.uploadDir, attachment.filePath);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  await prisma.facilityAttachment.delete({ where: { id: attachmentId } });

  const remaining = await prisma.facilityAttachment.count({ where: { facilityId } });
  if (remaining === 0) {
    await prisma.facility.update({ where: { id: facilityId }, data: { hasFieldPhoto: false } });
  }

  await createAuditLog({
    userId: user.id,
    entity: 'facility_attachment',
    entityId: attachmentId,
    action: 'delete',
  });
}
