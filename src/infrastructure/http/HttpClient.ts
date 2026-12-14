import { ApiError } from './ApiError'
import { mensajeDeError, type MensajesPorEstado } from './mensajes'

interface Opciones {
  baseUrl: string
  obtenerToken: () => string | null
  /** Se llama cuando el servidor rechaza un token que enviamos. */
  alVencerSesion: () => void
}

/** Único punto de salida a la red: agrega el token y unifica los errores. */
export class HttpClient {
  constructor(private readonly opciones: Opciones) {}

  get<T>(ruta: string) {
    return this.pedir<T>('GET', ruta)
  }

  post<T>(ruta: string, cuerpo?: unknown, mensajes?: MensajesPorEstado) {
    return this.pedir<T>('POST', ruta, cuerpo, mensajes)
  }

  put<T>(ruta: string, cuerpo: unknown) {
    return this.pedir<T>('PUT', ruta, cuerpo)
  }

  delete<T>(ruta: string) {
    return this.pedir<T>('DELETE', ruta)
  }

  private async pedir<T>(method: string, ruta: string, cuerpo?: unknown, mensajes?: MensajesPorEstado): Promise<T> {
    const { baseUrl, obtenerToken, alVencerSesion } = this.opciones
    const token = obtenerToken()
    const res = await fetch(`${baseUrl}${ruta}`, {
      method,
      headers: {
        ...(cuerpo !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    }).catch(() => {
      throw new ApiError(0, 'No pudimos conectar con el servidor. Intenta otra vez.')
    })

    if (res.status === 401 && token) alVencerSesion()
    if (!res.ok) throw new ApiError(res.status, await mensajeDeError(res, mensajes))

    const texto = await res.text()
    return (texto ? JSON.parse(texto) : undefined) as T
  }
}
