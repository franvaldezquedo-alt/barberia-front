import type { Turno } from '@/domain/models'
import type { DisponibilidadRepository } from '@/domain/ports'
import type { HttpClient } from '../HttpClient'
import { RUTAS } from '../rutas'

export class HttpDisponibilidadRepository implements DisponibilidadRepository {
  constructor(private readonly http: HttpClient) {}

  listarTurnos(slug: string, fecha: string, servicioId: string, barberoId: string | null) {
    return this.http.get<Turno[]>(RUTAS.catalogo.turnos(slug, fecha, servicioId, barberoId))
  }
}
