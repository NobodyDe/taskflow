import Cookies from 'js-cookie'
import { useAuthStore } from '@/stores/useAuthStore'

// A API devolve o access token em cookie; o request() o envia como Bearer a partir do store.
export function syncAccessTokenFromCookie() {
  const token = Cookies.get('access_token')

  if (!token) {
    useAuthStore.getState().logout()
    throw new Error('Token de autenticação não encontrado no cookie')
  }
  useAuthStore.getState().setAccessToken(token)
}
