// Único lugar donde se eligen las implementaciones concretas.
import { env } from '@/config/env'
import type {
  AgendaRepository,
  AuthRepository,
  CatalogoRepository,
  CitaRepository,
  DisponibilidadRepository,
  GestionRepository,
  MisCodigosStore,
  PlataformaRepository,
  SesionStore,
} from '@/domain/ports'
import { HttpClient } from '@/infrastructure/http/HttpClient'
import { HttpAgendaRepository } from '@/infrastructure/http/repositories/HttpAgendaRepository'
import { HttpAuthRepository } from '@/infrastructure/http/repositories/HttpAuthRepository'
import { HttpCatalogoRepository } from '@/infrastructure/http/repositories/HttpCatalogoRepository'
import { HttpCitaRepository } from '@/infrastructure/http/repositories/HttpCitaRepository'
import { HttpDisponibilidadRepository } from '@/infrastructure/http/repositories/HttpDisponibilidadRepository'
import { HttpGestionRepository } from '@/infrastructure/http/repositories/HttpGestionRepository'
import { HttpPlataformaRepository } from '@/infrastructure/http/repositories/HttpPlataformaRepository'
import { BrowserSesionStore } from '@/infrastructure/storage/BrowserSesionStore'
import { LocalMisCodigosStore } from '@/infrastructure/storage/LocalMisCodigosStore'

export interface Services {
  auth: AuthRepository
  plataforma: PlataformaRepository
  catalogo: CatalogoRepository
  disponibilidad: DisponibilidadRepository
  citas: CitaRepository
  agenda: AgendaRepository
  gestion: GestionRepository
  sesion: SesionStore
  misCodigos: MisCodigosStore
}

export function createServices(): Services {
  const sesion = new BrowserSesionStore()
  const http = new HttpClient({
    baseUrl: env.apiUrl,
    obtenerToken: () => sesion.obtener()?.token ?? null,
    alVencerSesion: () => sesion.borrar(),
  })

  return {
    auth: new HttpAuthRepository(http),
    plataforma: new HttpPlataformaRepository(http),
    catalogo: new HttpCatalogoRepository(http),
    disponibilidad: new HttpDisponibilidadRepository(http),
    citas: new HttpCitaRepository(http),
    agenda: new HttpAgendaRepository(http),
    gestion: new HttpGestionRepository(http),
    sesion,
    misCodigos: new LocalMisCodigosStore(),
  }
}
