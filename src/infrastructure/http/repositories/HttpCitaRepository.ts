import type { Cita, NuevaCita } from '@/domain/models'
import type { CitaRepository } from '@/domain/ports'
import { nuloSiNoExiste } from '../ApiError'
import type { HttpClient } from '../HttpClient'
import { RUTAS } from '../rutas'

export class HttpCitaRepository implements CitaRepository {
  constructor(private readonly http: HttpClient) {}

  crear(cita: NuevaCita) {
    return this.http.post<Cita>(RUTAS.citas.raiz, cita, { 409: 'Esa hora se acaba de ocupar. Elige otra.' })
  }

  listarMias() {
    return this.http.get<Cita[]>(RUTAS.citas.mias)
  }

  buscarPorCodigo(codigo: string) {
    return nuloSiNoExiste(this.http.get<Cita>(RUTAS.citas.una(codigo)))
  }

  anular(codigo: string) {
    return this.http.post<void>(RUTAS.citas.anulacion(codigo))
  }

  reportarPago(codigo: string, operacion: string) {
    return this.http.post<void>(RUTAS.citas.pagoReportado(codigo), { operacion })
  }
}
