import { Router } from 'express';
import { asyncHandler } from '../../middleware/errorHandler';
import { authMiddleware } from '../../middleware/auth';
import { requireManagerPlus } from '../../middleware/rbac';
import * as auditService from './audit.service';

const router = Router();

router.use(authMiddleware, requireManagerPlus);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = await auditService.listAuditLogs(req.user!, {
      entity: req.query.entity as string,
      entityId: req.query.entityId as string,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 50,
    });
    res.json({ success: true, data });
  })
);

export default router;
