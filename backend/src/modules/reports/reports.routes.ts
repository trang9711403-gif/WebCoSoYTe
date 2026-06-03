import { Router } from 'express';
import { asyncHandler } from '../../middleware/errorHandler';
import { authMiddleware } from '../../middleware/auth';
import { requireManagerPlus, requireStaffPlus } from '../../middleware/rbac';
import * as reportsService from './reports.service';

const router = Router();

router.use(authMiddleware);

router.get(
  '/facilities/export.xlsx',
  requireStaffPlus,
  asyncHandler(async (req, res) => {
    const buffer = await reportsService.exportFacilities(req.user!);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=facilities.xlsx');
    res.send(Buffer.from(buffer));
  })
);

router.get(
  '/audit/export.xlsx',
  requireManagerPlus,
  asyncHandler(async (req, res) => {
    const buffer = await reportsService.exportAuditLogs(req.user!);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=audit-logs.xlsx');
    res.send(Buffer.from(buffer));
  })
);

export default router;
