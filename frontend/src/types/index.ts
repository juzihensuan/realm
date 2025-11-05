export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
  quota?: number;
  rate_limit?: number;
}

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}

export interface CreateUserRequest {
  email: string;
  username: string;
  password: string;
  role: UserRole;
  quota?: number;
  rate_limit?: number;
}

export interface UpdateUserRequest {
  email?: string;
  username?: string;
  role?: UserRole;
  quota?: number;
  rate_limit?: number;
  status?: UserStatus;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
