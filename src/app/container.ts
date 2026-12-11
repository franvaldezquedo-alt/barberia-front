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
import {
  HttpAgendaRepository,
  HttpAuthRepository,
  HttpCatalogoRepository,
  HttpCitaRepository,
  HttpDisponibilidadRepository,
  HttpGestionRepository,
  HttpPlataformaRepository,
} from '@/infrastructure/http/repositories'
import { MockAuthRepository } from '@/infrastructure/mock/MockAuthRepository'
import { MockBarberia } from '@/infrastructure/mock/MockBarberia'
import { MockPlataformaRepository } from '@/infrastructure/mock/MockPlataformaRepository'
import { BrowserSesionStore } from '@/infrastructure/storage/BrowserSesionStore'
import { LocalMisCodigosStore } from '@/infrastructure/storage/LocalMisCodigosStore'

export interface Services {
  catalogo: CatalogoRepository
  disponibilidad: DisponibilidadRepository
  citas: CitaRepository
  agenda: AgendaRepository
  gestion: GestionRepository
  misCodigos: MisCodigosStore
  auth: AuthRepository
  plataforma: PlataformaRepository
  sesion: SesionStore
}

export function createServices(): Services {
  const misCodigos = new LocalMisCodigosStore()
  const sesion = new BrowserSesionStore()

  if (env.dataSource === 'http') {
    const http = new HttpClient(
      env.apiUrl,
      () => sesion.obtener()?.token ?? null,
      () => {
        sesion.borrar()
        window.location.reload()
      },
    )
    return {
      catalogo: new HttpCatalogoRepository(http),
      disponibilidad: new HttpDisponibilidadRepository(http),
      citas: new HttpCitaRepository(http),
      agenda: new HttpAgendaRepository(http),
      gestion: new HttpGestionRepository(http),
      misCodigos,
      auth: new HttpAuthRepository(http),
      plataforma: new HttpPlataformaRepository(http),
      sesion,
    }
  }

  const mock = new MockBarberia(sesion)
  return {
    catalogo: mock,
    disponibilidad: mock,
    citas: mock,
    agenda: mock,
    gestion: mock,
    misCodigos,
    auth: new MockAuthRepository(),
    plataforma: new MockPlataformaRepository(sesion),
    sesion,
  }
}
