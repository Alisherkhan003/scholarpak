import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import API from '../utils/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const saved = localStorage.getItem('user')
    if (token && saved) {
      try { setUser(JSON.parse(saved)) } catch { localStorage.removeItem('user') }
    }
    setLoading(false)
  }, [])

  const saveSession = (token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setUser(user)
  }

  const login = useCallback(async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password })
    saveSession(data.token, data.user)
    return data.user
  }, [])

  const register = useCallback(async (name, email, password) => {
    const { data } = await API.post('/auth/register', { name, email, password })
    saveSession(data.token, data.user)
    return data.user
  }, [])

  // Google OAuth — pass the ID token from Google
  const googleLogin = useCallback(async (googleToken) => {
    const { data } = await API.post('/auth/google', { token: googleToken })
    saveSession(data.token, data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    toast.success('Logged out')
  }, [])

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser)
    localStorage.setItem('user', JSON.stringify(updatedUser))
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await API.get('/auth/me')
      updateUser(data.user)
    } catch { /* silent */ }
  }, [updateUser])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
