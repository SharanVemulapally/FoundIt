import { apiClient } from './api';
import type { Claim, User } from '../types';

/**
 * Isolated claims & user authentication service layer prepared for Django REST Framework:
 * - GET/POST /api/claims/
 * - PATCH /api/claims/<id>/
 * - POST /api/users/register/
 * - POST /api/users/login/
 * - GET/PATCH /api/users/profile/
 */
export const claimService = {
  async listClaims(): Promise<{ data: Claim[]; fromDemo: boolean }> {
    try {
      const response = await apiClient.get('/api/claims/');
      return { data: response.data ?? [], fromDemo: false };
    } catch {
      return { data: [], fromDemo: true };
    }
  },

  async submitClaim(payload: {
    itemId: string;
    submittedAnswer: string;
  }): Promise<{ fromDemo: boolean; endpoint: string }> {
    try {
      await apiClient.post('/api/claims/', payload);
      return { fromDemo: false, endpoint: '/api/claims/' };
    } catch {
      return { fromDemo: true, endpoint: '/api/claims/' };
    }
  },

  async updateClaimStatus(
    claimId: string,
    payload: { status: Claim['status']; decisionNote?: string }
  ): Promise<{ fromDemo: boolean }> {
    try {
      await apiClient.patch(`/api/claims/${claimId}/`, payload);
      return { fromDemo: false };
    } catch {
      return { fromDemo: true };
    }
  },

  async login(payload: { username: string; password: string }): Promise<{
    fromDemo: boolean;
    user?: User;
  }> {
    try {
      const response = await apiClient.post('/api/users/login/', payload);
      return { fromDemo: false, user: response.data?.user };
    } catch {
      return { fromDemo: true };
    }
  },

  async register(payload: {
    username: string;
    email: string;
    password: string;
    role: 'student';
  }): Promise<{ fromDemo: boolean }> {
    try {
      await apiClient.post('/api/users/register/', payload);
      return { fromDemo: false };
    } catch {
      return { fromDemo: true };
    }
  },

  async updateProfile(payload: Partial<User>): Promise<{ fromDemo: boolean }> {
    try {
      await apiClient.patch('/api/users/profile/', payload);
      return { fromDemo: false };
    } catch {
      return { fromDemo: true };
    }
  },
};
