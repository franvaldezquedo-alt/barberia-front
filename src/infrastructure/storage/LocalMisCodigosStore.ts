import type { MisCodigosStore } from '@/domain/ports'
import { jsonStorage } from './jsonStorage'

const CLAVE = 'barberia.mis-codigos'

export class LocalMisCodigosStore implements MisCodigosStore {
  listar(): string[] {
    return jsonStorage.leer<string[]>(CLAVE, [])
  }
  agregar(codigo: string): void {
    jsonStorage.escribir(CLAVE, [...this.listar(), codigo])
  }
}
