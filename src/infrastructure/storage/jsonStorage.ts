const memoria = new Map<string, unknown>()

/** localStorage con respaldo en memoria si el navegador lo bloquea. */
export const jsonStorage = {
  leer<T>(clave: string, porDefecto: T): T {
    try {
      const valor = localStorage.getItem(clave)
      return valor ? (JSON.parse(valor) as T) : porDefecto
    } catch {
      return (memoria.get(clave) as T) ?? porDefecto
    }
  },
  escribir<T>(clave: string, valor: T): void {
    memoria.set(clave, valor)
    try {
      localStorage.setItem(clave, JSON.stringify(valor))
    } catch {
      // queda solo en memoria
    }
  },
}
