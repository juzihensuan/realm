import axios, { AxiosError, AxiosInstance } from 'axios'
import { storage } from '../utils/storage'
import { AuthResponse, LoginCredentials, RegisterData, ChangePasswordData } from '../types/auth'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

class ApiService {
  private api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.api.interceptors.request.use(
      (config) => {
        const token = storage.getAccessToken()
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true

          try {
            const refreshToken = storage.getRefreshToken()
            if (refreshToken) {
              const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                refreshToken,
              })
              const { accessToken } = response.data
              storage.setAccessToken(accessToken)
              originalRequest.headers.Authorization = `Bearer ${accessToken}`
              return this.api(originalRequest)
            }
          } catch (refreshError) {
            storage.clearAuth()
            window.location.href = '/login'
            return Promise.reject(refreshError)
          }
        }

        return Promise.reject(error)
      }
    )
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/login', credentials)
    return response.data
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/register', data)
    return response.data
  }

  async logout(): Promise<void> {
    try {
      await this.api.post('/auth/logout')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  async changePassword(data: ChangePasswordData): Promise<void> {
    await this.api.post('/auth/change-password', data)
  }

  async getCurrentUser() {
    const response = await this.api.get('/auth/me')
    return response.data
  }

  handleError(error: unknown): string {
    if (axios.isAxiosError(error)) {
      if (error.response?.data?.message) {
        return error.response.data.message
      }
      if (error.response?.status === 401) {
        return 'Invalid credentials'
      }
      if (error.response?.status === 403) {
        return 'Access denied'
      }
      if (error.response?.status === 404) {
        return 'Resource not found'
      }
      if (error.response?.status >= 500) {
        return 'Server error. Please try again later.'
      }
    }
    return 'An unexpected error occurred'
  }
}

export const apiService = new ApiService()
