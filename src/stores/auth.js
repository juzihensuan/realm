import { defineStore } from 'pinia'
import { authService } from '@/services/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    isAuthenticated: false,
    loading: false,
    error: null
  }),
  
  getters: {
    isLoggedIn: (state) => state.isAuthenticated && !!state.token,
    currentUser: (state) => state.user,
    userRole: (state) => state.user?.role || null
  },
  
  actions: {
    async login(credentials) {
      this.loading = true
      this.error = null
      
      try {
        const data = await authService.login(credentials)
        this.token = data.token
        this.user = data.user
        this.isAuthenticated = true
        
        localStorage.setItem('token', data.token)
        
        return data
      } catch (error) {
        this.error = error.response?.data?.message || 'Login failed'
        throw error
      } finally {
        this.loading = false
      }
    },
    
    async logout() {
      try {
        await authService.logout()
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        this.user = null
        this.token = null
        this.isAuthenticated = false
        localStorage.removeItem('token')
      }
    },
    
    async fetchCurrentUser() {
      if (!this.token) {
        return
      }
      
      this.loading = true
      
      try {
        const data = await authService.getCurrentUser()
        this.user = data.user || data
        this.isAuthenticated = true
      } catch (error) {
        this.logout()
        throw error
      } finally {
        this.loading = false
      }
    },
    
    async register(userData) {
      this.loading = true
      this.error = null
      
      try {
        const data = await authService.register(userData)
        return data
      } catch (error) {
        this.error = error.response?.data?.message || 'Registration failed'
        throw error
      } finally {
        this.loading = false
      }
    }
  }
})
