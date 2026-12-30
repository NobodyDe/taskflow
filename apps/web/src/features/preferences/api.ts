import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { User } from '@taskflow/contracts'
import { uploadImage } from '@/features/files/api'
import { request } from '@/lib/api-client'
import { useAuthStore } from '@/stores/useAuthStore'
import { currentPerson } from './utils/currentPerson'

export interface CurrentUserProfile extends Omit<User, 'initials'> {
  email: string
}

export const preferencesKeys = {
  profile: (userId?: string) => ['preferences', 'profile', userId] as const,
}

export function getCurrentUserProfile() {
  return request<CurrentUserProfile>('/users/me')
}

export function useCurrentUserProfile() {
  const userId = useAuthStore((state) => state.user?.id)

  return useQuery({
    queryKey: preferencesKeys.profile(userId),
    queryFn: getCurrentUserProfile,
    enabled: Boolean(userId),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCurrentPerson() {
  const user = useAuthStore((state) => state.user)
  const { data: profile } = useCurrentUserProfile()
  return currentPerson(user, profile)
}

/** null remove a foto. */
export async function saveAvatar(file: File | null) {
  if (!file) return request('/users/me/avatar', { method: 'DELETE' })
  const file_id = await uploadImage(file)
  await request('/users/me/avatar', { method: 'PUT', body: { file_id } })
}

export function useSaveAvatar() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveAvatar,
    // A foto aparece em membros, tarefas, comentários e atividade: tudo fica desatualizado.
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
