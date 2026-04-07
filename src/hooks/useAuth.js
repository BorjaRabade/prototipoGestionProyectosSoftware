import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { fetchApi } from '../services/api'

export const useAuth = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: async (poliza, fecha_nacimiento) => {
        try {
          const res = await fetchApi('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ poliza, fecha_nacimiento })
          })
          if (res.success && res.user) {
            set({ user: res.user, isAuthenticated: true })
            return { success: true }
          }
          return { success: false, error: 'Credenciales incorrectas' }
        } catch (error) {
          return { success: false, error: 'Error de servidor' }
        }
      },
      logout: async () => {
        try {
          await fetchApi('/auth/logout', { method: 'POST' })
        } catch (e) {
          // ignore
        }
        set({ user: null, isAuthenticated: false })
      }
    }),
    {
      name: 'auth-storage',
    }
  )
)
