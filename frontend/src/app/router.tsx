import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PublicLayout } from '@/shared/layouts/PublicLayout';
import { DashboardLayout } from '@/shared/layouts/DashboardLayout';
import { ProtectedRoute } from '@/app/ProtectedRoute';
import { LoginPage } from '@/features/auth/LoginPage';
import { HomePage } from '@/features/public/HomePage';
import { SearchPage } from '@/features/public/SearchPage';
import { MapPage } from '@/features/public/MapPage';
import { FacilityDetailPage } from '@/features/public/FacilityDetailPage';
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage';
import { AdminFacilitiesPage } from '@/features/admin/AdminFacilitiesPage';
import { AdminUsersPage } from '@/features/admin/AdminUsersPage';
import { AdminAuditPage } from '@/features/admin/AdminAuditPage';
import { AdminApprovalsPage } from '@/features/admin/AdminApprovalsPage';
import { AdminReportsPage } from '@/features/admin/AdminReportsPage';
import { ManagerReportsPage } from '@/features/manager/ManagerReportsPage';
import { ManagerDashboardPage } from '@/features/manager/ManagerDashboardPage';
import { ManagerFacilitiesPage } from '@/features/manager/ManagerFacilitiesPage';
import { ManagerApprovalsPage } from '@/features/manager/ManagerApprovalsPage';
import { StaffDashboardPage } from '@/features/staff/StaffDashboardPage';
import { StaffFacilitiesPage } from '@/features/staff/StaffFacilitiesPage';
import { FacilityWizardPage } from '@/features/staff/FacilityWizardPage';
import { ReviewerDashboardPage } from '@/features/reviewer/ReviewerDashboardPage';
import { ReviewerQueuePage } from '@/features/reviewer/ReviewerQueuePage';
import { ReviewPage } from '@/features/reviewer/ReviewPage';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'map', element: <MapPage /> },
      { path: 'co-so/:slug', element: <FacilityDetailPage /> },
    ],
  },
  { path: 'login', element: <LoginPage /> },
  {
    path: 'admin',
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        element: <DashboardLayout role="admin" />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'facilities', element: <AdminFacilitiesPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'audit', element: <AdminAuditPage /> },
          { path: 'approvals', element: <AdminApprovalsPage /> },
          { path: 'reports', element: <AdminReportsPage /> },
        ],
      },
    ],
  },
  {
    path: 'manager',
    element: <ProtectedRoute allowedRoles={['manager']} />,
    children: [
      {
        element: <DashboardLayout role="manager" />,
        children: [
          { index: true, element: <ManagerDashboardPage /> },
          { path: 'facilities', element: <ManagerFacilitiesPage /> },
          { path: 'approvals', element: <ManagerApprovalsPage /> },
          { path: 'reports', element: <ManagerReportsPage /> },
        ],
      },
    ],
  },
  {
    path: 'staff',
    element: <ProtectedRoute allowedRoles={['staff']} />,
    children: [
      {
        element: <DashboardLayout role="staff" />,
        children: [
          { index: true, element: <StaffDashboardPage /> },
          { path: 'facilities', element: <StaffFacilitiesPage /> },
          { path: 'wizard', element: <FacilityWizardPage /> },
        ],
      },
    ],
  },
  {
    path: 'reviewer',
    element: <ProtectedRoute allowedRoles={['reviewer']} />,
    children: [
      {
        element: <DashboardLayout role="reviewer" />,
        children: [
          { index: true, element: <ReviewerDashboardPage /> },
          { path: 'queue', element: <ReviewerQueuePage /> },
          { path: 'review/:id', element: <ReviewPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
