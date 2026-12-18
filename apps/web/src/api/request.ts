import { useAuthStore } from '../stores/useAuthStore'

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

export async function request<T = void>(
  path: string,
  { method = 'GET', body, params }: RequestOptions = {}
): Promise<T> {
  const hasBody = body !== undefined
  const response = await fetch(buildUrl(path, params), {
    method,
    credentials: 'include',
    headers: buildHeaders(hasBody),
    body: hasBody ? JSON.stringify(body) : undefined,
  })

  const data = await parseBody(response)
  if (!response.ok) throw new ApiError(response.status, data)
  return data as T
}
