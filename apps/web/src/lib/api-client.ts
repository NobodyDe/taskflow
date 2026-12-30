import Cookies from 'js-cookie'
import { useAuthStore } from '@/stores/useAuthStore'

const BASE_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, data: unknown) {
    super(`Request failed with status ${status}`)
    this.status = status
    this.data = data
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  params?: Record<string, string>
}

function buildUrl(path: string, params?: Record<string, string>) {
  const url = new URL(`${BASE_URL}${path}`)
  if (params) url.search = new URLSearchParams(params).toString()
  return url
}

function buildHeaders(hasBody: boolean) {
  const { accessToken } = useAuthStore.getState()
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (hasBody) headers['Content-Type'] = 'application/json'
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  return headers
}

async function parseBody(response: Response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function send(path: string, { method = 'GET', body, params }: RequestOptions) {
  const hasBody = body !== undefined
  return fetch(buildUrl(path, params), {
    method,
    credentials: 'include',
    headers: buildHeaders(hasBody),
    body: hasBody ? JSON.stringify(body) : undefined,
  })
}

/** Envio direto ao storage: a própria URL autoriza, então não leva cookies nem token. */
export async function uploadToUrl(url: string, file: File): Promise<void> {
  const response = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  })
  if (!response.ok) throw new ApiError(response.status, await parseBody(response))
}

async function renewSession() {
  const { ok } = await send('/auth/refresh', { method: 'POST' })
  const token = ok && Cookies.get('access_token')
  if (token) useAuthStore.getState().setAccessToken(token)
  return Boolean(token)
}

export async function request<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(path, options)
  // O token de acesso dura 15 minutos: renova a sessão e repete o pedido uma vez.
  if (response.status === 401 && !path.startsWith('/auth/') && (await renewSession())) {
    response = await send(path, options)
  }

  const data = await parseBody(response)
  if (!response.ok) throw new ApiError(response.status, data)
  return data as T
}
