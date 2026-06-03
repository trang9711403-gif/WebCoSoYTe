import { AppError } from './errors';

export type AuthUser = {
  id: string;
  email: string;
  role: 'admin' | 'manager' | 'staff' | 'reviewer';
  fullName: string;
  scopes: { districtId: string; wardId: string | null }[];
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export { AppError };
