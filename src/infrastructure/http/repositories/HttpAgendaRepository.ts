import type { Cita, CitaManual, EstadoManual, Turno } from '@/domain/models'
import type { AgendaRepository } from '@/domain/ports'
import type { HttpClient } from '../HttpClient'
import { RUTAS } from '../rutas'

export class HttpAgendaRepository implements AgendaRepository {
  constructor(private readonly http: HttpClient) {}

  listarEntre(desde: string, hasta: string) {
    return this.http.get<Cita[]>(RUTAS.agenda.entre(desde, hasta))
  }

  listarPorValidar() {
    return this.http.get<Cita[]>(RUTAS.agenda.porValidar)
  }

  listarTurnos(fecha: string, servicioId: string, barberoId: string | null) {
    return this.http.get<Turno[]>(RUTAS.agenda.turnos(fecha, servicioId, barberoId))
  }

  confirmarPago(codigo: string) {
    return this.http.post<void>(RUTAS.agenda.confirmacionPago(codigo))
  }

  rechazarPago(codigo: string) {
    return this.http.post<void>(RUTAS.agenda.rechazoPago(codigo))
  }

  crearManual(cita: CitaManual) {
    return this.http.post<Cita>(RUTAS.agenda.citas, cita, { 409: 'Esa hora se acaba de ocupar. Elige otra.' })
  }

  cambiarEstado(codigo: string, estado: EstadoManual) {
    return this.http.put<void>(RUTAS.agenda.estado(codigo), { estado })
  }
}
