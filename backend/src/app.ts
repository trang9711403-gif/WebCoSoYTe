import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import catalogsRoutes from './modules/catalogs/catalogs.routes';
import facilitiesRoutes from './modules/facilities/facilities.routes';
import attachmentsRoutes from './modules/attachments/attachments.routes';
import publicRoutes from './modules/public/public.routes';
import geoRoutes from './modules/geo/geo.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import reportsRoutes from './modules/reports/reports.routes';
import auditRoutes from './modules/audit/audit.routes';
import mapillaryRoutes from './modules/mapillary/mapillary.routes';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use('/uploads', express.static(path.resolve(config.uploadDir)));

  app.get('/health', (_req, res) => {
    res.json({ success: true, message: 'OK' });
  });

  const api = express.Router();
  api.use('/auth', authRoutes);
  api.use('/admin/users', usersRoutes);
  api.use('/catalogs', catalogsRoutes);
  api.use('/facilities', facilitiesRoutes);
  api.use('/facilities/:id/attachments', attachmentsRoutes);
  api.use('/public', publicRoutes);
  api.use('/geo', geoRoutes);
  api.use('/dashboard', dashboardRoutes);
  api.use('/reports', reportsRoutes);
  api.use('/audit-logs', auditRoutes);
  api.use('/mapillary', mapillaryRoutes);

  app.use('/api/v1', api);

  app.use((err: Error, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err.message.includes('images are allowed') || err.name === 'MulterError') {
      return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
  });

  app.use(errorHandler);

  return app;
}

export default createApp;
