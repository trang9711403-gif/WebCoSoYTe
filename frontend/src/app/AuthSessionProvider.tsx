import { useEffect, useState, type ReactNode } from 'react';
import { LoadingSpinner } from '@/shared/components';
import { fetchMe } from '@/shared/api/endpoints';
import { tryRefreshSession } from '@/shared/api/client';
import { handleSessionExpired } from '@/shared/lib/sessionExpired';
import { useAuthStore } from '@/shared/store/authStore';

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const { isAuthenticated, refreshToken } = useAuthStore.getState();
      if (!isAuthenticated) {
        if (!cancelled) setReady(true);
        return;
      }

      try {
        await fetchMe();
      } catch {
        if (refreshToken) {
          const ok = await tryRefreshSession();
          if (!ok) handleSessionExpired();
        } else {
          handleSessionExpired();
        }
      }

      if (!cancelled) setReady(true);
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return children;
}
