export type MensajesPorEstado = Partial<Record<number, string>>

const POR_DEFECTO: MensajesPorEstado = {
  401: 'Tu sesión venció. Ingresa otra vez.',
  403: 'No tienes permiso para esta acción.',
  404: 'Esta información no está disponible por ahora.',
  405: 'Esta información no está disponible por ahora.',
  409: 'Ese registro ya existe.',
}

interface CuerpoError {
  message?: string
  violations?: { message: string }[] // errores de validación de Quarkus
}

/** Gana lo que explique el servidor; luego el texto de quien llama y, al final, el general. */
export async function mensajeDeError(res: Response, propios: MensajesPorEstado = {}): Promise<string> {
  const cuerpo = (await res.json().catch(() => null)) as CuerpoError | null
  if (cuerpo?.violations?.length) return cuerpo.violations.map((v) => v.message).join('. ')
  return cuerpo?.message || propios[res.status] || POR_DEFECTO[res.status] || `Error inesperado (${res.status}).`
}
