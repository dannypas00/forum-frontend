import { ApiError, HttpError, NotFoundError } from '../../errors'

export interface SpringClientOptions {
  /** Origin of the Spring backend. Empty means same origin (the Vite dev proxy). */
  baseUrl?: string
  username?: string
  password?: string
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

/** Thin `fetch` wrapper: auth, JSON bodies and mapping HTTP failures onto `ApiError`s. */
export class SpringClient {
  private readonly baseUrl: string
  private readonly authorization?: string

  constructor(options: SpringClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? '').replace(/\/+$/, '')
    if (options.username) {
      this.authorization = `Basic ${btoa(`${options.username}:${options.password ?? ''}`)}`
    }
  }

  get<T>(path: string): Promise<T> {
    return this.request<T>('GET', path)
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>('POST', path, body)
  }

  put<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>('PUT', path, body)
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>('DELETE', path)
  }

  private async request<T>(method: Method, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {}
    if (this.authorization) headers.Authorization = this.authorization
    if (body !== undefined) headers['Content-Type'] = 'application/json'

    const label = `${method} ${path}`
    let response: Response
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        // Spring Security redirects unauthenticated requests to its login page;
        // following that would hand us HTML with a 200.
        redirect: 'manual',
      })
    } catch (error) {
      throw new ApiError(`Spring: ${label} failed: network error`, { cause: error })
    }

    if (response.type === 'opaqueredirect') {
      throw new HttpError(401, `Spring: ${label} was redirected (not authenticated?)`)
    }
    if (response.status === 404) {
      throw new NotFoundError(`Spring: ${label} not found`)
    }
    if (!response.ok) {
      throw new HttpError(response.status, `Spring: ${label} failed with ${response.status}`, {
        cause: await response.text().catch(() => undefined),
      })
    }

    const text = await response.text()
    return (text === '' ? null : JSON.parse(text)) as T
  }
}
