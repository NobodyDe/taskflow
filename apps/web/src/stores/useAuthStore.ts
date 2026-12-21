import { create } from 'zustand'
import type { User } from '@taskflow/contracts'
import { jwtDecode } from 'jwt-decode'

type SessionProfile = Partial<Pick<User, 'first_name' | 'last_name' | 'color_hex' | 'position'>>

interface AuthState {
  accessToken: string | null
  isAuthenticated: boolean
  user: (SessionProfile & Pick<User, 'id' | 'initials'>) | null
  setAccessToken: (token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  isAuthenticated: false,
  user: null,
  setAccessToken: (token) => {
    const { sub, ...profile } = jwtDecode<SessionProfile & { sub: string }>(token)
    const initials = (
      (profile.first_name?.[0] ?? '') + (profile.last_name?.[0] ?? '')
    ).toUpperCase()
    const user = { ...profile, id: sub, initials: initials || 'US' }

    set({ accessToken: token, isAuthenticated: true, user })
  },
  logout: () => set({ accessToken: null, isAuthenticated: false, user: null }),
}))
