import { useMutation } from '@tanstack/react-query'
import Cookies from 'js-cookie'
import { request } from '@/lib/api-client'
import { useAuthStore } from '@/stores/useAuthStore'

interface CheckEmailResponse {
  userEmailExist: boolean
}

interface LoginInput {
  email: string
  password: string
}

export interface CreateAccountPayload {
  first_name: string
  last_name: string
  position: string
  color_hex: string
  email: string
  password: string
}

// A API devolve o access token em cookie; o request() o envia como Bearer a partir do store.
function syncAccessTokenFromCookie() {
  const token = Cookies.get('access_token')

  if (!token) {
    useAuthStore.getState().logout()
    throw new Error('Token de autenticação não encontrado no cookie')
  }
  useAuthStore.getState().setAccessToken(token)
}

export function checkEmail(email: string) {
  return request<CheckEmailResponse>('/auth/check-email', { method: 'POST', body: { email } })
}

export function useCheckEmail() {
  return useMutation({ mutationFn: checkEmail })
}

export async function login({ email, password }: LoginInput) {
  await request('/auth/login', { method: 'POST', body: { email, password } })
  syncAccessTokenFromCookie()
}

export function useLogin() {
  return useMutation({ mutationFn: login })
}

export async function createAccount(payload: CreateAccountPayload) {
  await request('/auth/create-account', { method: 'POST', body: payload })
  syncAccessTokenFromCookie()
}

export function useCreateAccount() {
  return useMutation({ mutationFn: createAccount })
}

// Usado pelo AuthProvider fora do React Query, para restaurar a sessão ao abrir o app.
export async function refreshToken() {
  await request('/auth/refresh', { method: 'POST' })
  syncAccessTokenFromCookie()
}
