import { Router } from 'express';
import { z } from 'zod';
import { FacilityStatus, ReviewAction } from '@prisma/client';
import { asyncHandler } from '../../middleware/errorHandler';
import { authMiddleware } from '../../middleware/auth';
import { requireManagerPlus, requireReviewerPlus, requireStaffPlus } from '../../middleware/rbac';
import * as facilitiesService from './facilities.service';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const status = req.query.status;
    const statusArr = status
      ? (Array.isArray(status) ? status : [status]).map(String) as FacilityStatus[]
      : undefined;

    const result = await facilitiesService.listFacilities(req.user!, {
      q: req.query.q as string,
      status: statusArr,
      facilityTypeId: req.query.facilityTypeId
        ? (Array.isArray(req.query.facilityTypeId)
            ? req.query.facilityTypeId
            : [req.query.facilityTypeId]
          ).map(String)
        : undefined,
      districtId: req.query.districtId
        ? (Array.isArray(req.query.districtId) ? req.query.districtId : [req.query.districtId]).map(String)
        : undefined,
      createdBy: req.query.createdBy as string,
      missingCoords: req.query.missingCoords === 'true',
      missingFieldPhoto: req.query.missingFieldPhoto === 'true',
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
    });
    res.json({ success: true, data: result });
  })
);

router.get(
  '/queue',
  requireReviewerPlus,
  asyncHandler(async (req, res) => {
    const data = await facilitiesService.getReviewQueue(req.user!);
    res.json({ success: true, data });
  })
);

router.post(
  '/',
  requireStaffPlus,
  asyncHandler(async (req, res) => {
    const optionalString = z.preprocess(
      (val) => (val === '' || val === null ? undefined : val),
      z.string().optional()
    );
    const optionalEmail = z.preprocess(
      (val) => (val === '' || val === null ? undefined : val),
      z.string().email().optional()
    );
    const optionalUrl = z.preprocess(
      (val) => (val === '' || val === null ? undefined : val),
      z.string().url().optional()
    );

    const body = z
      .object({
        code: z.string().trim().min(1, 'Mã cơ sở không được để trống'),
        name: z.string().trim().min(2, 'Tên cơ sở phải có ít nhất 2 ký tự'),
        facilityTypeId: z.string().uuid('Loại hình không hợp lệ'),
        phone: optionalString,
        email: optionalEmail,
        website: optionalUrl,
        addressLine: z.string().trim().min(5, 'Địa chỉ phải có ít nhất 5 ký tự'),
        provinceId: z.string().uuid('Tỉnh/thành không hợp lệ'),
        districtId: z.string().uuid('Quận/huyện không hợp lệ'),
        wardId: z.string().uuid('Phường/xã không hợp lệ'),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        description: optionalString,
        verificationNote: optionalString,
      })
      .parse(req.body);

    const data = await facilitiesService.createFacility(req.user!, body);
    res.status(201).json({ success: true, data });
  })
);

router.post(
  '/bulk/approve',
  requireManagerPlus,
  asyncHandler(async (req, res) => {
    const { ids } = z.object({ ids: z.array(z.string().uuid()) }).parse(req.body);
    const data = await facilitiesService.bulkApprove(req.user!, ids);
    res.json({ success: true, data });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = await facilitiesService.getFacility(req.user!, req.params.id);
    res.json({ success: true, data });
  })
);

router.patch(
  '/:id',
  requireStaffPlus,
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        name: z.string().min(2).optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        website: z.string().url().optional(),
        addressLine: z.string().min(5).optional(),
        description: z.string().optional(),
        verificationNote: z.string().optional(),
        openingHours: z.unknown().optional(),
      })
      .parse(req.body);

    const data = await facilitiesService.updateFacility(req.user!, req.params.id, body);
    res.json({ success: true, data });
  })
);

router.patch(
  '/:id/location',
  requireStaffPlus,
  asyncHandler(async (req, res) => {
    const body = z.object({ latitude: z.number(), longitude: z.number() }).parse(req.body);
    const data = await facilitiesService.updateLocation(
      req.user!,
      req.params.id,
      body.latitude,
      body.longitude
    );
    res.json({ success: true, data });
  })
);

router.delete(
  '/:id',
  requireManagerPlus,
  asyncHandler(async (req, res) => {
    const data = await facilitiesService.deleteFacility(req.user!, req.params.id);
    res.json({ success: true, data });
  })
);

router.post(
  '/:id/submit',
  requireStaffPlus,
  asyncHandler(async (req, res) => {
    const data = await facilitiesService.submitForReview(req.user!, req.params.id);
    res.json({ success: true, data });
  })
);

router.post(
  '/:id/review',
  requireReviewerPlus,
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        action: z.nativeEnum(ReviewAction),
        note: z.string().optional(),
        checklist: z.record(z.boolean()).optional(),
      })
      .parse(req.body);

    const data = await facilitiesService.reviewFacility(
      req.user!,
      req.params.id,
      body.action,
      body.note,
      body.checklist
    );
    res.json({ success: true, data });
  })
);

router.post(
  '/:id/approve',
  requireManagerPlus,
  asyncHandler(async (req, res) => {
    const data = await facilitiesService.approveFacility(req.user!, req.params.id);
    res.json({ success: true, data });
  })
);

router.post(
  '/:id/reject-final',
  requireManagerPlus,
  asyncHandler(async (req, res) => {
    const { note } = z.object({ note: z.string().optional() }).parse(req.body);
    const data = await facilitiesService.rejectFinal(req.user!, req.params.id, note);
    res.json({ success: true, data });
  })
);

router.post(
  '/:id/inactivate',
  requireManagerPlus,
  asyncHandler(async (req, res) => {
    const data = await facilitiesService.inactivateFacility(req.user!, req.params.id);
    res.json({ success: true, data });
  })
);

export default router;
