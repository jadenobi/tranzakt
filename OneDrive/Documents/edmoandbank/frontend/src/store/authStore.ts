import { create } from 'zustand';
import api from '../utils/api';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
  avatarUrl?: string;
  kycStatus?: 'unverified' | 'pending' | 'verified' | 'rejected';
  phone?: string;
  country?: string;
  ssn?: string;
  accountTier?: string;
  accountSubtype?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<any>;
  register: (
    firstName: string, 
    lastName: string, 
    email: string, 
    password: string,
    bankType: 'personal' | 'business' | 'US' | 'International',
    country: string,
    ssn?: string,
    verificationDocs?: string,
    accountTier?: 'regular' | 'advanced',
    accountSubtype?: string
  ) => Promise<any>;
  logout: () => void;
  clearError: () => void;
  setUser: (user: User | null) => void;
  updateProfile: (data: Partial<User>) => Promise<any>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: (() => {
    try {
      const storedUser = localStorage.getItem('auth_user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  })(),
  token: localStorage.getItem('auth_token'),
  isLoading: false,
  error: null,
  isAuthenticated: !!localStorage.getItem('auth_token'),

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data.requiresEmailVerification) {
        set({ 
          isLoading: false, 
          user: { email: response.data.email } as any 
        });
        return { requiresEmailVerification: true };
      }

      const { accessToken, user } = response.data;
      
      localStorage.setItem('auth_token', accessToken);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('auth_user', JSON.stringify(user));
      set({ 
        token: accessToken, 
        user,
        isAuthenticated: true,
        isLoading: false 
      });
      return user;
    } catch (error: any) {
      if (error.response?.status === 403 && error.response?.data?.requiresEmailVerification) {
        set({ isLoading: false });
        return { 
          requiresEmailVerification: true, 
          email: error.response.data.email,
          message: error.response.data.message 
        };
      }
      const message = error.response?.data?.message || 'Login failed';
      set({ 
        error: message,
        isLoading: false 
      });
      throw new Error(message);
    }
  },

  register: async (
    firstName: string, 
    lastName: string, 
    email: string, 
    password: string,
    bankType: 'personal' | 'business' | 'US' | 'International' = 'personal',
    country: string = 'International',
    ssn?: string,
    verificationDocs?: string,
    accountTier: 'regular' | 'advanced' = 'regular',
    accountSubtype: string = 'standard'
  ) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/auth/register', {
        firstName,
        lastName,
        email,
        password,
        bankType,
        country,
        ssn,
        verificationDocs,
        accountTier,
        accountSubtype
      });

      if (response.data.requiresEmailVerification) {
        set({ 
          isLoading: false, 
          user: { email } as any 
        });
        return { requiresEmailVerification: true };
      }

      const { accessToken, user } = response.data;
      
      localStorage.setItem('auth_token', accessToken);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('auth_user', JSON.stringify(user));
      set({ 
        token: accessToken, 
        user,
        isAuthenticated: true,
        isLoading: false 
      });
      return user;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed';
      set({ 
        error: message,
        isLoading: false 
      });
      throw new Error(message);
    }
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('token');
    localStorage.removeItem('auth_user');
    set({ 
      user: null, 
      token: null, 
      isAuthenticated: false,
      error: null 
    });
  },

  clearError: () => {
    set({ error: null });
  },

  setUser: (user: User | null) => {
    set({ user });
  },

  updateProfile: async (data: Partial<User>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put('/auth/update-profile', data);
      const updatedUser = response.data.user;
      
      localStorage.setItem('auth_user', JSON.stringify(updatedUser));
      set({ 
        user: updatedUser,
        isLoading: false 
      });
      return updatedUser;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Profile update failed';
      set({ 
        error: message,
        isLoading: false 
      });
      throw new Error(message);
    }
  },
}));
