import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      initializeAuth: () => {
        const token = localStorage.getItem('token')
        if (token) {
          get().getMe()
        }
      },

      register: async (name, email, password, phone) => {
        set({ isLoading: true, error: null })
        try {
          const res = await api.post('/auth/register', { name, email, password, phone })
          localStorage.setItem('token', res.data.token)
          set({ user: res.data.user, token: res.data.token, isAuthenticated: true, isLoading: false })
          return { success: true }
        } catch (error) {
          set({ error: error.response?.data?.message || 'Registration failed', isLoading: false })
          return { success: false, message: error.response?.data?.message }
        }
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const res = await api.post('/auth/login', { email, password })
          localStorage.setItem('token', res.data.token)
          set({ user: res.data.user, token: res.data.token, isAuthenticated: true, isLoading: false })
          return { success: true }
        } catch (error) {
          set({ error: error.response?.data?.message || 'Login failed', isLoading: false })
          return { success: false, message: error.response?.data?.message }
        }
      },

      getMe: async () => {
        try {
          const res = await api.get('/auth/me')
          set({ user: res.data.user, isAuthenticated: true })
        } catch (error) {
          localStorage.removeItem('token')
          set({ user: null, token: null, isAuthenticated: false })
        }
      },

      logout: () => {
        localStorage.removeItem('token')
        set({ user: null, token: null, isAuthenticated: false, error: null })
      },

      updateProfile: async (data) => {
        try {
          const res = await api.put('/auth/profile', data)
          set({ user: res.data.user })
          return { success: true }
        } catch (error) {
          return { success: false, message: error.response?.data?.message }
        }
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token })
    }
  )
)

export default useAuthStore
export { api }
