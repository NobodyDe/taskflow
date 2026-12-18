import { useMutation } from '@tanstack/react-query'
import { request } from '@/lib/api-client'
import { syncAccessTokenFromCookie } from './session'

export interface CreateAccountPayload {
  first_name: string
  last_name: string
  position: string
  color_hex: string
  email: string
  password: string
}

export async function createAccount(payload: CreateAccountPayload) {
  await request('/auth/create-account', { method: 'POST', body: payload })
  syncAccessTokenFromCookie()
}

export function useCreateAccount() {
  return useMutation({ mutationFn: createAccount })
}
