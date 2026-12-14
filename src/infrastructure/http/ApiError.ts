export class ApiError extends Error {
  constructor(
    /** Código HTTP; 0 si no hubo respuesta. */
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/** Convierte un 404 en null, para búsquedas donde no encontrar nada es un resultado válido. */
export async function nuloSiNoExiste<T>(peticion: Promise<T>): Promise<T | null> {
  try {
    return await peticion
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null
    throw e
  }
}
