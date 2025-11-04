import { UserProfile, UpdateProfileRequest, ChangePasswordRequest, QuotaStatus } from '../types/user';

const API_BASE_URL = '/api';

export const api = {
  async getProfile(): Promise<UserProfile> {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      headers: {
        'x-user-id': 'user-1'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }
    
    return response.json();
  },

  async updateProfile(data: UpdateProfileRequest): Promise<{ message: string; profile: UserProfile }> {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': 'user-1'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update profile');
    }
    
    return response.json();
  },

  async changePassword(data: ChangePasswordRequest): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': 'user-1'
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to change password');
    }
    
    return response.json();
  },

  async getQuota(): Promise<QuotaStatus> {
    const response = await fetch(`${API_BASE_URL}/quota`, {
      headers: {
        'x-user-id': 'user-1'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch quota information');
    }
    
    return response.json();
  }
};
