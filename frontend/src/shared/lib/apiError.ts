import axios from 'axios';
import { isSessionExpiryHandled } from '@/shared/lib/sessionExpired';

export function getApiErrorMessage(err: unknown, fallback = 'Thao tác thất bại'): string {
  if (!axios.isAxiosError(err)) return fallback;

  const data = err.response?.data as
    | { message?: string; errors?: { message?: string; path?: (string | number)[] }[] }
    | undefined;

  if (data?.errors?.length) {
    const first = data.errors[0];
    if (first.path?.length) {
      return `${first.path.join('.')}: ${first.message ?? 'Invalid'}`;
    }
    return first.message ?? data.message ?? fallback;
  }

  if (err.response?.status === 401) {
    if (isSessionExpiryHandled()) return '';
    return 'Phiên đăng nhập hết hạn, vui lòng đăng nhập lại';
  }

  return data?.message ?? fallback;
}
