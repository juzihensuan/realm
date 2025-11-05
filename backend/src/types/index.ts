export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
  quota?: number;
  rate_limit?: number;
  status: UserStatus;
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
  user: Omit<User, 'password'>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
