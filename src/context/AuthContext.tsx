import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authService } from '@/services/authService'
import { setUnauthorizedHandler } from '@/services/api'

interface AuthContextValue {
  isAuthenticated: boolean
  // يرجع رسالة الخطأ لو فشل، أو null لو نجح
  login: (password: string) => Promise<string | null>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  isAuthenticated: false,
  login: async () => 'غير متاح',
  logout: () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => authService.isAuthenticated())

  useEffect(() => {
    // لو أي طلب أدمن رجع 401، نخرج المستخدم لصفحة الدخول
    setUnauthorizedHandler(() => setIsAuthenticated(false))
    // نتأكد إن التوكن المحفوظ لسه صالح
    if (authService.isAuthenticated()) {
      authService.verify().then((ok) => {
        if (!ok) {
          authService.logout()
          setIsAuthenticated(false)
        }
      })
    }
    return () => setUnauthorizedHandler(null)
  }, [])

  const login = async (password: string) => {
    const error = await authService.login(password)
    if (!error) setIsAuthenticated(true)
    return error
  }

  const logout = () => {
    authService.logout()
    setIsAuthenticated(false)
  }

  return <AuthContext.Provider value={{ isAuthenticated, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
