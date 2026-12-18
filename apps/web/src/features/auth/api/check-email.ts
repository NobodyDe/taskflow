import { useMutation } from '@tanstack/react-query'
import { request } from '@/lib/api-client'

interface CheckEmailResponse {
  userEmailExist: boolean
}

export function checkEmail(email: string) {
  return request<CheckEmailResponse>('/auth/check-email', { method: 'POST', body: { email } })
}

export function useCheckEmail() {
  return useMutation({ mutationFn: checkEmail })
}
