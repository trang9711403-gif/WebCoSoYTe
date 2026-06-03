import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../middleware/errorHandler';
import * as geoService from './geo.service';

const router = Router();

router.get(
  '/reverse',
  asyncHandler(async (req, res) => {
    const { lat, lng } = z
      .object({ lat: z.coerce.number(), lng: z.coerce.number() })
      .parse(req.query);
    const data = await geoService.reverseGeocode(lat, lng);
    res.json({ success: true, data });
  })
);

router.get(
  '/search',
  asyncHandler(async (req, res) => {
    const { q } = z.object({ q: z.string().min(2) }).parse(req.query);
    const data = await geoService.searchAddress(q);
    res.json({ success: true, data });
  })
);

export default router;
