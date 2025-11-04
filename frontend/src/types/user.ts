export interface UserProfile {
  id: string;
  email: string;
  username: string;
  fullName: string;
  bio?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileRequest {
  username?: string;
  fullName?: string;
  bio?: string;
  avatar?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface QuotaStatus {
  userId: string;
  apiCalls: {
    current: number;
    limit: number;
    resetAt: string;
  };
  storage: {
    used: number;
    limit: number;
    unit: string;
  };
  rateLimits: {
    requestsPerMinute: {
      current: number;
      limit: number;
    };
    requestsPerHour: {
      current: number;
      limit: number;
    };
  };
}
