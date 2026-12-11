/** Formato de respuesta esperado de la API. Si tu ApiResponse<T> difiere, cámbialo solo aquí. */
interface ApiResponse<T> {
  data: T
  message?: string
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

export class HttpClient {
  constructor(
    private readonly baseUrl: string,
    private readonly getToken: () => string | null = () => null,
    private readonly onSesionVencida: () => void = () => {},
  ) {}

  get<T>(path: string) {
    return this.request<T>(path)
  }

  post<T>(path: string, body?: unknown) {
    return this.request<T>(path, {
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  }

  put<T>(path: string, body: unknown) {
    return this.request<T>(path, { method: 'PUT', body: JSON.stringify(body) })
  }

  delete<T>(path: string) {
    return this.request<T>(path, { method: 'DELETE' })
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = this.getToken()
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    })
    if (res.status === 401 && token) this.onSesionVencida()
    if (res.status === 204) return undefined as T
    const json = (await res.json().catch(() => null)) as ApiResponse<T> | null
    if (!res.ok || !json) {
      throw new ApiError(json?.message ?? 'No pudimos conectar. Intenta otra vez.', res.status)
    }
    return json.data
  }
}
