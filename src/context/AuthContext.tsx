import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User, AuthContextType, LoginCredentials, RegisterData, ChangePasswordData } from '../types/auth'
import { apiService } from '../services/api'
import { storage } from '../utils/storage'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const token = storage.getAccessToken()
      const savedUser = storage.getUser()

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser))
          const currentUser = await apiService.getCurrentUser()
          setUser(currentUser)
          storage.setUser(JSON.stringify(currentUser))
        } catch (error) {
          storage.clearAuth()
          setUser(null)
        }
      }
      setIsLoading(false)
    }

    initAuth()
  }, [])

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await apiService.login(credentials)
      storage.setTokens(response.tokens)
      storage.setUser(JSON.stringify(response.user))
      setUser(response.user)
    } catch (error) {
      throw error
    }
  }

  const register = async (data: RegisterData) => {
    try {
      const response = await apiService.register(data)
      storage.setTokens(response.tokens)
      storage.setUser(JSON.stringify(response.user))
      setUser(response.user)
    } catch (error) {
      throw error
    }
  }

  const logout = async () => {
    try {
      await apiService.logout()
    } finally {
      storage.clearAuth()
      setUser(null)
    }
  }

  const changePassword = async (data: ChangePasswordData) => {
    try {
      await apiService.changePassword(data)
    } catch (error) {
      throw error
    }
  }

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    changePassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
