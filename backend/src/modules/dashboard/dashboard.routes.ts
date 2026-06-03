import { Router } from 'express';
import { asyncHandler } from '../../middleware/errorHandler';
import { authMiddleware } from '../../middleware/auth';
import * as dashboardService from './dashboard.service';

const router = Router();

router.use(authMiddleware);

router.get(
  '/admin',
  asyncHandler(async (req, res) => {
    if (req.user!.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const data = await dashboardService.getAdminDashboard();
    res.json({ success: true, data });
  })
);

router.get(
  '/manager',
  asyncHandler(async (req, res) => {
    if (!['admin', 'manager'].includes(req.user!.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const data = await dashboardService.getManagerDashboard(req.user!);
    res.json({ success: true, data });
  })
);

router.get(
  '/staff',
  asyncHandler(async (req, res) => {
    if (!['admin', 'staff', 'manager'].includes(req.user!.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const data = await dashboardService.getStaffDashboard(req.user!);
    res.json({ success: true, data });
  })
);

router.get(
  '/reviewer',
  asyncHandler(async (req, res) => {
    if (!['admin', 'reviewer'].includes(req.user!.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const data = await dashboardService.getReviewerDashboard(req.user!);
    res.json({ success: true, data });
  })
);

export default router;
