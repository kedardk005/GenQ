import { api } from './api';
import { User } from '../types';

export interface AuthResponse {
  token: string;
  user: User;
}

export const auth = {
  signup: async (email: string, password: string, name?: string): Promise<AuthResponse> => {
    return api('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    return api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  googleAuth: async (credential: string): Promise<AuthResponse> => {
    return api('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    });
  },

  logout: async (): Promise<void> => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  },
};

export const handleAuthSuccess = (response: AuthResponse): void => {
  localStorage.setItem('token', response.token);
  window.location.href = '/';
};
