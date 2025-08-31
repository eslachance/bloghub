import { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { trpc } from '../trpc'

interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'author' | 'user'
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Check for existing session on mount
  const { data: meData, isError } = trpc.auth.me.useQuery(undefined, {
    retry: false,
  })

  // Update user state when meData changes
  useEffect(() => {
    if (meData) {
      setUser(meData)
      setIsLoading(false)
    } else if (isError) {
      setIsLoading(false)
    }
  }, [meData, isError])

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      setUser(data.user)
      // Set session cookie
      document.cookie = `session=${data.sessionId}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`
    },
  })

  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: (data) => {
      setUser(data.user)
      // Set session cookie
      document.cookie = `session=${data.sessionId}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`
    },
  })

  const login = async (username: string, password: string) => {
    await loginMutation.mutateAsync({ username, password })
  }

  const register = async (username: string, email: string, password: string) => {
    await registerMutation.mutateAsync({ username, email, password })
  }

  const logout = async () => {
    try {
      await fetch('/logout', {
        method: 'POST',
        credentials: 'include',
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      // Clear session cookie
      document.cookie = 'session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    }
  }

  const value = {
    user,
    isLoading,
    login,
    register,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
