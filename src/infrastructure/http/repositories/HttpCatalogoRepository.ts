import type { Barberia, Barbero, ConfigPago, Servicio } from '@/domain/models'
import type { CatalogoRepository } from '@/domain/ports'
import { nuloSiNoExiste } from '../ApiError'
import type { HttpClient } from '../HttpClient'
import { RUTAS } from '../rutas'

export class HttpCatalogoRepository implements CatalogoRepository {
  constructor(private readonly http: HttpClient) {}

  listarBarberias() {
    return this.http.get<Barberia[]>(RUTAS.catalogo.barberias)
  }

  obtenerBarberia(slug: string) {
    return nuloSiNoExiste(this.http.get<Barberia>(RUTAS.catalogo.barberia(slug)))
  }

  listarServicios(slug: string) {
    return this.http.get<Servicio[]>(RUTAS.catalogo.servicios(slug))
  }

  listarBarberos(slug: string) {
    return this.http.get<Barbero[]>(RUTAS.catalogo.barberos(slug))
  }

  obtenerConfigPago(slug: string) {
    return this.http.get<ConfigPago>(RUTAS.catalogo.configPago(slug))
  }
}
