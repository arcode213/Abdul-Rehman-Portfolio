import { create } from 'zustand';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
}

interface AuthState {
  /** Short-lived JWT access token — kept in memory only (never persisted). */
  accessToken: string | null;
  user: AdminUser | null;
  /** True until the initial silent-refresh attempt on app load completes. */
  isBootstrapping: boolean;
  setAuth: (accessToken: string, user?: AdminUser | null) => void;
  setAccessToken: (accessToken: string) => void;
  clearAuth: () => void;
  setBootstrapped: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isBootstrapping: true,
  setAuth: (accessToken, user) =>
    set((state) => ({ accessToken, user: user !== undefined ? user : state.user })),
  setAccessToken: (accessToken) => set({ accessToken }),
  clearAuth: () => set({ accessToken: null, user: null }),
  setBootstrapped: () => set({ isBootstrapping: false }),
}));
