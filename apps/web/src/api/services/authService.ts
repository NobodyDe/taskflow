import Cookies from 'js-cookie'

import { useAuthStore } from '../../stores/useAuthStore'
import { request } from '../request'

interface CheckEmailResponse {
  userEmailExist: boolean
}

export interface CreateAccountPayload {
  first_name: string
  last_name: string
  position: string
  color_hex: string
  email: string
  password: string
}

export class AuthService {
  private static syncAccessTokenFromCookie() {
    const token = Cookies.get('access_token')

    if (!token) {
      useAuthStore.getState().logout()
      throw new Error('Token de autenticação não encontrado no cookie')
    }
    useAuthStore.getState().setAccessToken(token)
  }

  static async checkEmail(email: string) {
    return request<CheckEmailResponse>('/auth/check-email', { method: 'POST', body: { email } })
  }

  static async auth(email: string, password: string) {
    await request('/auth/login', { method: 'POST', body: { email, password } })
    AuthService.syncAccessTokenFromCookie()
  }

  static async refreshToken() {
    await request('/auth/refresh', { method: 'POST' })
    AuthService.syncAccessTokenFromCookie()
  }

  static async createAccount(payload: CreateAccountPayload) {
    await request('/auth/create-account', { method: 'POST', body: payload })
    AuthService.syncAccessTokenFromCookie()
  }
}
