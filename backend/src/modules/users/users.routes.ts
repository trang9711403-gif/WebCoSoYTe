import { Router } from 'express';
import { z } from 'zod';
import { Role, UserStatus } from '@prisma/client';
import { asyncHandler } from '../../middleware/errorHandler';
import { authMiddleware } from '../../middleware/auth';
import { requireAdmin } from '../../middleware/rbac';
import * as usersService from './users.service';

const router = Router();

router.use(authMiddleware, requireAdmin);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { role, status, q } = req.query;
    const users = await usersService.listUsers({
      role: role as Role | undefined,
      status: status as UserStatus | undefined,
      q: q as string | undefined,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
    });
    res.json({ success: true, data: users });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        email: z.string().email(),
        password: z.string().min(8),
        fullName: z.string().min(2),
        role: z.nativeEnum(Role),
        phone: z.string().optional(),
        scopes: z
          .array(z.object({ districtId: z.string().uuid(), wardId: z.string().uuid().optional() }))
          .optional(),
      })
      .parse(req.body);

    const user = await usersService.createUser(body, req.user!.id);
    res.status(201).json({ success: true, data: user });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const user = await usersService.getUser(req.params.id);
    res.json({ success: true, data: user });
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        fullName: z.string().min(2).optional(),
        role: z.nativeEnum(Role).optional(),
        status: z.nativeEnum(UserStatus).optional(),
        phone: z.string().optional(),
        password: z.string().min(8).optional(),
        scopes: z
          .array(z.object({ districtId: z.string().uuid(), wardId: z.string().uuid().optional() }))
          .optional(),
      })
      .parse(req.body);

    const user = await usersService.updateUser(req.params.id, body, req.user!.id);
    res.json({ success: true, data: user });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const user = await usersService.deleteUser(req.params.id, req.user!.id);
    res.json({ success: true, data: user });
  })
);

export default router;
