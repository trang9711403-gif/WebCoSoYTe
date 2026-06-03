import { Router } from 'express';
import { z } from 'zod';
import { AttachmentType } from '@prisma/client';
import { asyncHandler } from '../../middleware/errorHandler';
import { authMiddleware } from '../../middleware/auth';
import { requireStaffPlus } from '../../middleware/rbac';
import { upload } from '../../middleware/upload';
import * as attachmentsService from './attachments.service';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = await attachmentsService.listAttachments(req.user!, req.params.id);
    res.json({ success: true, data });
  })
);

router.post(
  '/',
  requireStaffPlus,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File is required' });
    }

    const meta = z
      .object({
        type: z.nativeEnum(AttachmentType).default('facade'),
        capturedLat: z.coerce.number().optional(),
        capturedLng: z.coerce.number().optional(),
        capturedAt: z.string().optional(),
      })
      .parse(req.body);

    const data = await attachmentsService.uploadAttachment(req.user!, req.params.id, req.file, meta);
    res.status(201).json({ success: true, data });
  })
);

router.delete(
  '/:attachmentId',
  asyncHandler(async (req, res) => {
    await attachmentsService.deleteAttachment(req.user!, req.params.id, req.params.attachmentId);
    res.json({ success: true, message: 'Deleted' });
  })
);

export default router;
