import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../middleware/errorHandler';
import { authMiddleware } from '../../middleware/auth';
import { requireAdmin } from '../../middleware/rbac';
import * as catalogsService from './catalogs.service';

const router = Router();

router.get(
  '/provinces',
  asyncHandler(async (_req, res) => {
    const data = await catalogsService.listProvinces();
    res.json({ success: true, data });
  })
);

router.get(
  '/districts',
  asyncHandler(async (req, res) => {
    const provinceId = req.query.provinceId as string | undefined;
    const data = await catalogsService.listDistricts(provinceId);
    res.json({ success: true, data });
  })
);

router.get(
  '/wards',
  asyncHandler(async (req, res) => {
    const districtId = req.query.districtId as string | undefined;
    const data = await catalogsService.listWards(districtId);
    res.json({ success: true, data });
  })
);

router.get(
  '/facility-types',
  asyncHandler(async (_req, res) => {
    const data = await catalogsService.listFacilityTypes();
    res.json({ success: true, data });
  })
);

router.post(
  '/facility-types',
  authMiddleware,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        code: z.string().min(1),
        name: z.string().min(1),
        description: z.string().optional(),
        icon: z.string().optional(),
      })
      .parse(req.body);
    const data = await catalogsService.createFacilityType(body, req.user!.id);
    res.status(201).json({ success: true, data });
  })
);

router.patch(
  '/facility-types/:id',
  authMiddleware,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
      })
      .parse(req.body);
    const data = await catalogsService.updateFacilityType(req.params.id, body, req.user!.id);
    res.json({ success: true, data });
  })
);

router.delete(
  '/facility-types/:id',
  authMiddleware,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await catalogsService.deleteFacilityType(req.params.id, req.user!.id);
    res.json({ success: true, message: 'Deleted' });
  })
);

export default router;
