import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../middleware/errorHandler';
import * as publicService from './public.service';

const router = Router();

router.get(
  '/facilities',
  asyncHandler(async (req, res) => {
    const data = await publicService.listPublicFacilities({
      q: req.query.q as string,
      facilityTypeId: req.query.facilityTypeId as string,
      provinceId: req.query.provinceId as string,
      districtId: req.query.districtId as string,
      wardId: req.query.wardId as string,
      hasFieldPhoto: req.query.hasFieldPhoto === 'true' ? true : undefined,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/facilities/nearby',
  asyncHandler(async (req, res) => {
    const { lat, lng, radiusKm, limit } = z
      .object({
        lat: z.coerce.number(),
        lng: z.coerce.number(),
        radiusKm: z.coerce.number().min(0.1).max(50).default(5),
        limit: z.coerce.number().min(1).max(100).default(20),
      })
      .parse(req.query);

    const data = await publicService.findNearby(lat, lng, radiusKm, limit);
    res.json({ success: true, data });
  })
);

router.get(
  '/facilities/:slug',
  asyncHandler(async (req, res) => {
    const data = await publicService.getPublicFacility(req.params.slug);
    res.json({ success: true, data });
  })
);

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const data = await publicService.getPublicStats(req.query.provinceId as string);
    res.json({ success: true, data });
  })
);

export default router;
