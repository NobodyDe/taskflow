import { request } from '@/lib/api-client'
import { syncAccessTokenFromCookie } from './session'

export async function refreshToken() {
  await request('/auth/refresh', { method: 'POST' })
  syncAccessTokenFromCookie()
}
