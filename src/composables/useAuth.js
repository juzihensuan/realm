import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

export function useAuth() {
  const authStore = useAuthStore()
  const router = useRouter()

  const isAuthenticated = computed(() => authStore.isLoggedIn)
  const user = computed(() => authStore.currentUser)
  const loading = computed(() => authStore.loading)

  const login = async (credentials) => {
    try {
      await authStore.login(credentials)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      }
    }
  }

  const logout = async () => {
    await authStore.logout()
    router.push('/login')
  }

  const register = async (userData) => {
    try {
      await authStore.register(userData)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Registration failed' 
      }
    }
  }

  return {
    isAuthenticated,
    user,
    loading,
    login,
    logout,
    register
  }
}
