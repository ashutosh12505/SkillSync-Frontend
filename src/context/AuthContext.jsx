import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { jwtDecode } from 'jwt-decode'
import { authAPI, userAPI } from '../utils/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  const decodeAndSetUser = useCallback(async (jwtToken) => {
    try {
      const decoded = jwtDecode(jwtToken)
      const email = decoded.sub
      const role = decoded.role
      // JWT may not contain id, fetch full user by email from backend
      let userId = decoded.id
      if (!userId && email) {
        try {
          const res = await userAPI.getByEmail(email)
          userId = res.data?.id || res.data?.data?.id
        } catch (e) {
          console.error('Failed to fetch user by email:', e)
        }
      }
      setUser({ email, role, id: userId })
    } catch (error) {
      console.error('Invalid token:', error)
      logout()
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      if (token) {
        await decodeAndSetUser(token)
      }
      setLoading(false)
    }
    init()
  }, [token, decodeAndSetUser])

  const login = async (email, password) => {
    const response = await authAPI.login(email, password)
    const jwtToken = response.data.data
    localStorage.setItem('token', jwtToken)
    setToken(jwtToken)
    decodeAndSetUser(jwtToken)
    return response.data
  }

  const register = async (name, email, password, role) => {
    const response = await authAPI.register(name, email, password, role)
    return response.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  const hasRole = (role) => {
    return user?.role === role
  }

  const isAdmin = () => hasRole('ROLE_ADMIN')
  const isMentor = () => hasRole('ROLE_MENTOR')
  const isLearner = () => hasRole('ROLE_LEARNER')

  const value = {
    user,
    token,
    login,
    register,
    logout,
    loading,
    hasRole,
    isAdmin,
    isMentor,
    isLearner,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
