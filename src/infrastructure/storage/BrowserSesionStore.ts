import type { Sesion } from '@/domain/models'
import type { SesionStore } from '@/domain/ports'

const CLAVE = 'barberia.sesion'

/** La sesión dura lo que dure la pestaña. */
export class BrowserSesionStore implements SesionStore {
  private memoria: Sesion | null = null

  obtener(): Sesion | null {
    try {
      const valor = sessionStorage.getItem(CLAVE)
      return valor ? (JSON.parse(valor) as Sesion) : null
    } catch {
      return this.memoria
    }
  }

  guardar(sesion: Sesion) {
    this.memoria = sesion
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(sesion))
    } catch {
      // queda solo en memoria
    }
  }

  borrar() {
    this.memoria = null
    try {
      sessionStorage.removeItem(CLAVE)
    } catch {
      // nada que borrar
    }
  }
}
