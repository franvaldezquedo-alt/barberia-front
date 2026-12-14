import type { Sesion } from '@/domain/models'
import type { SesionStore } from '@/domain/ports'

const CLAVE = 'barberia.sesion'

/** La sesión dura lo que dure la pestaña. Si el navegador bloquea sessionStorage, queda solo en memoria. */
export class BrowserSesionStore implements SesionStore {
  private actual = leer()
  private readonly oyentes = new Set<() => void>()

  obtener() {
    return this.actual
  }

  guardar(sesion: Sesion) {
    this.cambiar(sesion)
  }

  borrar() {
    this.cambiar(null)
  }

  suscribir(alCambiar: () => void) {
    this.oyentes.add(alCambiar)
    return () => {
      this.oyentes.delete(alCambiar)
    }
  }

  private cambiar(sesion: Sesion | null) {
    this.actual = sesion
    try {
      if (sesion) sessionStorage.setItem(CLAVE, JSON.stringify(sesion))
      else sessionStorage.removeItem(CLAVE)
    } catch {
      // queda solo en memoria
    }
    this.oyentes.forEach((avisar) => avisar())
  }
}

function leer(): Sesion | null {
  try {
    const valor = sessionStorage.getItem(CLAVE)
    return valor ? (JSON.parse(valor) as Sesion) : null
  } catch {
    return null
  }
}
