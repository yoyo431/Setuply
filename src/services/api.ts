// عميل HTTP بسيط للتعامل مع سيرفر Setuply
// في التطوير: Vite بيحوّل /api للسيرفر المحلي (شوف vite.config.ts)
// في الإنتاج: حط رابط السيرفر في VITE_API_URL (مثلاً https://setuply-api.vercel.app)

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const TOKEN_KEY = 'setuply_admin_token'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token: string) {
    localStorage.setItem(TOKEN_KEY, token)
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* ignore */
    }
  },
}

// بيتنادى لما السيرفر يرد بـ 401 على طلب أدمن (الجلسة انتهت)
let onUnauthorized: (() => void) | null = null
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

type Query = Record<string, string | number | boolean | undefined | null>

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; query?: Query; auth?: boolean } = {},
): Promise<T> {
  const { method = 'GET', body, query, auth = false } = options
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query || {})) {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v))
  }
  const qs = params.toString()
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = tokenStore.get()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${API_URL}/api${path}${qs ? `?${qs}` : ''}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('مقدرناش نوصل للسيرفر. اتأكد إنه شغال وإن النت متصل.', 0)
  }

  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && auth) {
      tokenStore.clear()
      onUnauthorized?.()
    }
    throw new ApiError((data as { error?: string }).error || 'حصلت مشكلة، حاول تاني.', res.status)
  }
  return data as T
}

// يرجع undefined بدل ما يرمي خطأ لو العنصر مش موجود (404)
export async function apiOptional<T>(path: string): Promise<T | undefined> {
  try {
    return await api<T>(path)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined
    throw err
  }
}
