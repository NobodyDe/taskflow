import { useQuery } from '@tanstack/react-query'
import type { User } from '@taskflow/contracts'
import { request } from '@/lib/api-client'

export interface CurrentUserProfile extends Omit<User, 'initials'> {
  email: string
}

export const preferencesKeys = {
  profile: ['preferences', 'profile'] as const,
}

export function getCurrentUserProfile() {
  return request<CurrentUserProfile>('/users/me')
}

export function useCurrentUserProfile(enabled = true) {
  return useQuery({
    queryKey: preferencesKeys.profile,
    queryFn: getCurrentUserProfile,
    enabled,
    staleTime: 1000 * 60 * 5,
  })
}
