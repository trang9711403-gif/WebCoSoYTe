export type Role = 'admin' | 'manager' | 'staff' | 'reviewer';

export type FacilityStatus =
  | 'draft'
  | 'pending_review'
  | 'needs_revision'
  | 'verified'
  | 'approved'
  | 'rejected'
  | 'inactive';

export interface UserScope {
  districtId: string;
  districtName: string;
  wardId?: string | null;
  wardName?: string | null;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  phone?: string | null;
  status?: 'active' | 'locked';
  scopes?: UserScope[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PublicFacility {
  id: string;
  slug: string;
  name: string;
  code: string;
  phone?: string | null;
  email?: string | null;
  addressLine: string;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  facilityType?: { id: string; name: string; code: string };
  district?: { id: string; name: string };
  ward?: { id: string; name: string };
  hasFieldPhoto?: boolean;
  mapillaryHasCoverage?: boolean;
  distanceKm?: number;
  attachments?: FacilityAttachment[];
}

export interface FacilityAttachment {
  id: string;
  type: 'facade' | 'panorama' | 'license';
  filePath: string;
  fileName: string;
  capturedLat?: number | null;
  capturedLng?: number | null;
  capturedAt?: string | null;
  mimeType?: string;
}

export interface Facility extends PublicFacility {
  status: FacilityStatus;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Province {
  id: string;
  code: string;
  name: string;
}

export interface District {
  id: string;
  code: string;
  name: string;
  provinceId: string;
}

export interface Ward {
  id: string;
  code: string;
  name: string;
  districtId: string;
}

export interface FacilityType {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  userId: string;
  user?: { fullName: string; email: string };
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface DashboardKpis {
  totalFacilities?: number;
  approved?: number;
  pendingReview?: number;
  verified?: number;
  missingCoords?: number;
  withFieldPhoto?: number;
  withMapillaryCoverage?: number;
  mapillaryCoveragePercent?: number;
  activeUsers?: number;
  total?: number;
  needsRevision?: number;
  progressPercent?: number;
  myDrafts?: number;
  myPending?: number;
  queueSize?: number;
}
