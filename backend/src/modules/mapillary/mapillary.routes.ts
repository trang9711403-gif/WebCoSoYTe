import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../middleware/errorHandler';
import * as mapillaryService from './mapillary.service';

const router = Router();

router.get(
  '/nearest',
  asyncHandler(async (req, res) => {
    const { lat, lng, facilityId, radius } = z
      .object({
        lat: z.coerce.number(),
        lng: z.coerce.number(),
        facilityId: z.string().uuid().optional(),
        radius: z.coerce.number().min(1).max(50).optional(),
      })
      .parse(req.query);

    const data = await mapillaryService.getNearestMapillaryImage(
      lng,
      lat,
      facilityId,
      radius,
    );
    res.json({ success: true, data });
  }),
);

export default router;
