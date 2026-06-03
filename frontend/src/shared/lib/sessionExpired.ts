import { useAuthStore } from '@/shared/store/authStore';

export const SESSION_EXPIRED_EVENT = 'webcosoyte:session-expired';
export const SESSION_EXPIRED_MESSAGE =
  'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';

let handled = false;

export function resetSessionExpiryHandled() {
  handled = false;
}

export function isSessionExpiryHandled() {
  return handled;
}

export function handleSessionExpired() {
  if (handled) return;
  handled = true;

  const { isAuthenticated, logout } = useAuthStore.getState();
  if (isAuthenticated) logout();

  window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));

  setTimeout(() => {
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      window.location.assign('/login');
    }
  }, 2000);
}
