import apiClient from '@/shared/api/client';
import { normalizeFacilityCoords } from '@/shared/lib/formatNumber';
import type {
  ApiResponse,
  AuditLog,
  DashboardKpis,
  District,
  Facility,
  FacilityAttachment,
  FacilityType,
  PaginatedResult,
  Province,
  PublicFacility,
  User,
  Ward,
} from '@/shared/types';

export async function loginApi(email: string, password: string) {
  const { data } = await apiClient.post<
    ApiResponse<{ accessToken: string; refreshToken: string; user: User }>
  >('/auth/login', { email, password });
  return data.data;
}

export async function fetchMe() {
  const { data } = await apiClient.get<ApiResponse<User>>('/auth/me');
  return data.data;
}

export async function fetchPublicFacilities(params: Record<string, string | number | boolean | undefined>) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResult<PublicFacility>>>('/public/facilities', {
    params,
  });
  return {
    ...data.data,
    items: data.data.items.map(normalizeFacilityCoords),
  };
}

export async function fetchPublicFacility(slug: string) {
  const { data } = await apiClient.get<ApiResponse<PublicFacility>>(`/public/facilities/${slug}`);
  return normalizeFacilityCoords(data.data);
}

export async function fetchNearbyFacilities(lat: number, lng: number, radiusKm = 5) {
  const { data } = await apiClient.get<ApiResponse<PublicFacility[]>>('/public/facilities/nearby', {
    params: { lat, lng, radiusKm },
  });
  return data.data.map(normalizeFacilityCoords);
}

export async function fetchPublicStats() {
  const { data } = await apiClient.get<ApiResponse<Record<string, number>>>('/public/stats');
  return data.data;
}

export async function fetchFacilities(params: Record<string, unknown> = {}) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResult<Facility>>>('/facilities', { params });
  return {
    ...data.data,
    items: data.data.items.map(normalizeFacilityCoords),
  };
}

export async function fetchFacility(id: string) {
  const { data } = await apiClient.get<ApiResponse<Facility>>(`/facilities/${id}`);
  return normalizeFacilityCoords(data.data);
}

export async function fetchReviewQueue() {
  const { data } = await apiClient.get<ApiResponse<Facility[]>>('/facilities/queue');
  return data.data.map(normalizeFacilityCoords);
}

export async function fetchUsers(params: { q?: string; role?: string; status?: string; page?: number; limit?: number } = {}) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResult<User>>>('/admin/users', { params });
  return data.data;
}

export async function createUser(body: Record<string, unknown>) {
  const { data } = await apiClient.post<ApiResponse<User>>('/admin/users', body);
  return data.data;
}

export async function updateUser(id: string, body: Record<string, unknown>) {
  const { data } = await apiClient.patch<ApiResponse<User>>(`/admin/users/${id}`, body);
  return data.data;
}

export async function deleteUser(id: string) {
  const { data } = await apiClient.delete<ApiResponse<User>>(`/admin/users/${id}`);
  return data.data;
}

export async function deleteFacility(id: string) {
  const { data } = await apiClient.delete<ApiResponse<Facility>>(`/facilities/${id}`);
  return normalizeFacilityCoords(data.data);
}

export async function fetchAuditLogs(params: Record<string, string | number | undefined> = {}) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResult<AuditLog>>>('/audit-logs', { params });
  return data.data;
}

export async function fetchDashboard(role: 'admin' | 'manager' | 'staff' | 'reviewer') {
  const { data } = await apiClient.get<
    ApiResponse<{ kpis: DashboardKpis; charts?: Record<string, unknown>; recentFacilities?: Facility[] }>
  >(`/dashboard/${role}`);
  return data.data;
}

export async function fetchProvinces() {
  const { data } = await apiClient.get<ApiResponse<Province[]>>('/catalogs/provinces');
  return data.data;
}

export async function fetchDistricts(provinceId?: string) {
  const { data } = await apiClient.get<ApiResponse<District[]>>('/catalogs/districts', {
    params: provinceId ? { provinceId } : undefined,
  });
  return data.data;
}

export async function fetchWards(districtId?: string) {
  const { data } = await apiClient.get<ApiResponse<Ward[]>>('/catalogs/wards', {
    params: districtId ? { districtId } : undefined,
  });
  return data.data;
}

export async function fetchFacilityTypes() {
  const { data } = await apiClient.get<ApiResponse<FacilityType[]>>('/catalogs/facility-types');
  return data.data;
}

export async function createFacility(body: Record<string, unknown>) {
  const { data } = await apiClient.post<ApiResponse<Facility>>('/facilities', body);
  return data.data;
}

export async function updateFacility(id: string, body: Record<string, unknown>) {
  const { data } = await apiClient.patch<ApiResponse<Facility>>(`/facilities/${id}`, body);
  return data.data;
}

export async function updateFacilityLocation(id: string, latitude: number, longitude: number) {
  const { data } = await apiClient.patch<ApiResponse<Facility>>(`/facilities/${id}/location`, {
    latitude,
    longitude,
  });
  return data.data;
}

export async function submitFacility(id: string) {
  const { data } = await apiClient.post<ApiResponse<Facility>>(`/facilities/${id}/submit`);
  return data.data;
}

export async function reviewFacility(
  id: string,
  action: string,
  note?: string,
  checklist?: Record<string, boolean>,
) {
  const { data } = await apiClient.post<ApiResponse<Facility>>(`/facilities/${id}/review`, {
    action,
    note,
    checklist,
  });
  return data.data;
}

export async function approveFacility(id: string) {
  const { data } = await apiClient.post<ApiResponse<Facility>>(`/facilities/${id}/approve`);
  return data.data;
}

export async function rejectFacility(id: string, note?: string) {
  const { data } = await apiClient.post<ApiResponse<Facility>>(`/facilities/${id}/reject-final`, { note });
  return data.data;
}

export async function bulkApproveFacilities(ids: string[]) {
  const { data } = await apiClient.post<ApiResponse<{ approved: number }>>('/facilities/bulk/approve', { ids });
  return data.data;
}

export async function fetchFacilityAttachments(facilityId: string) {
  const { data } = await apiClient.get<ApiResponse<FacilityAttachment[]>>(
    `/facilities/${facilityId}/attachments`,
  );
  return data.data;
}

export async function uploadFacilityAttachment(
  facilityId: string,
  file: File,
  meta?: { capturedLat?: number; capturedLng?: number; type?: 'facade' | 'panorama' | 'license' },
) {
  const form = new FormData();
  form.append('file', file);
  form.append('type', meta?.type ?? 'facade');
  if (meta?.capturedLat != null) form.append('capturedLat', String(meta.capturedLat));
  if (meta?.capturedLng != null) form.append('capturedLng', String(meta.capturedLng));
  form.append('capturedAt', new Date().toISOString());

  const { data } = await apiClient.post<ApiResponse<FacilityAttachment>>(
    `/facilities/${facilityId}/attachments`,
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.data;
}
