import axios from 'axios';
import { AuthResponse, LoginRequest, User, CreateUserRequest, UpdateUserRequest, PaginatedResponse } from '../types';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },
  
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me');
    return response.data;
  }
};

export const userAPI = {
  getUsers: async (page: number = 1, limit: number = 10, search?: string): Promise<PaginatedResponse<User>> => {
    const params: any = { page, limit };
    if (search) params.search = search;
    const response = await api.get<PaginatedResponse<User>>('/users', { params });
    return response.data;
  },
  
  getUserById: async (id: string): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },
  
  createUser: async (userData: CreateUserRequest): Promise<User> => {
    const response = await api.post<User>('/users', userData);
    return response.data;
  },
  
  updateUser: async (id: string, userData: UpdateUserRequest): Promise<User> => {
    const response = await api.put<User>(`/users/${id}`, userData);
    return response.data;
  },
  
  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
  
  updateUserRole: async (id: string, role: string): Promise<User> => {
    const response = await api.patch<User>(`/users/${id}/role`, { role });
    return response.data;
  },
  
  updateUserQuota: async (id: string, quota: number, rate_limit: number): Promise<User> => {
    const response = await api.patch<User>(`/users/${id}/quota`, { quota, rate_limit });
    return response.data;
  }
};

export default api;
