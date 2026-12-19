// Simple user store using Zustand
import { create } from "zustand";

export interface AuthUser {
  id?: string | number;
  email?: string;
  name?: string;
  role?: string;
  [key: string]: unknown;
}

interface UserState {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  isLoading: boolean;
  setIsLoading: (value: boolean) => void;
  selectedCustomerId?: string | number;
  setSelectedCustomerId?: (id: string | number) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  isAuthenticated: false,
  setIsAuthenticated: (value) => set({ isAuthenticated: value }),
  isLoading: true,
  setIsLoading: (value) => set({ isLoading: value }),
  selectedCustomerId: undefined,
  setSelectedCustomerId: (id) => set({ selectedCustomerId: id }),
}));
