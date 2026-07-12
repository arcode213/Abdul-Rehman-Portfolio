import { useEffect } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/auth';
import { authApi } from '../services/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

/**
 * On first load the access token lives only in memory, so a page refresh
 * loses it. This silently exchanges the httpOnly refresh-token cookie for a
 * fresh access token to restore the session, then fetches the user profile.
 */
export function useBootstrapAuth() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const setBootstrapped = useAuthStore((s) => s.setBootstrapped);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const { data } = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        if (cancelled) return;
        setAuth(data.accessToken);
        try {
          const user = await authApi.me();
          if (!cancelled) setAuth(data.accessToken, user);
        } catch {
          /* profile fetch is best-effort */
        }
      } catch {
        if (!cancelled) clearAuth();
      } finally {
        if (!cancelled) setBootstrapped();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [setAuth, clearAuth, setBootstrapped]);
}
