import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { ForbiddenError } from '../utils/errors';

export function requireRoles(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ForbiddenError('Authentication required'));
    }
    if (!roles.includes(req.user.role as Role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  return requireRoles('admin')(req, _res, next);
}

export function requireStaffPlus(req: Request, _res: Response, next: NextFunction) {
  return requireRoles('admin', 'manager', 'staff')(req, _res, next);
}

export function requireManagerPlus(req: Request, _res: Response, next: NextFunction) {
  return requireRoles('admin', 'manager')(req, _res, next);
}

export function requireReviewerPlus(req: Request, _res: Response, next: NextFunction) {
  return requireRoles('admin', 'reviewer')(req, _res, next);
}
