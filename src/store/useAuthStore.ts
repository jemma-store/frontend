import { create } from 'zustand';

interface AuthState {
  isAuth: boolean;
  isAuthChecked: boolean;
  setAuthenticated: () => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  isAuth: false,
  isAuthChecked: false,
  setAuthenticated: () => set({ isAuth: true, isAuthChecked: true }),
  clearSession: () => set({ isAuth: false, isAuthChecked: true }),
}));
