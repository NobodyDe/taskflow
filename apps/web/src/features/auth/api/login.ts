import { useMutation } from '@tanstack/react-query'
import { request } from '@/lib/api-client'
import { syncAccessTokenFromCookie } from './session'

interface LoginInput {
  email: string
  password: string
}

export async function login({ email, password }: LoginInput) {
  await request('/auth/login', { method: 'POST', body: { email, password } })
  syncAccessTokenFromCookie()
}

export function useLogin() {
  return useMutation({ mutationFn: login })
}
