import type { BarberiaAdmin, BarberiaCreada, RegistroBarberia } from '@/domain/models'
import type { PlataformaRepository } from '@/domain/ports'
import type { HttpClient } from '../HttpClient'
import { RUTAS } from '../rutas'

export class HttpPlataformaRepository implements PlataformaRepository {
  constructor(private readonly http: HttpClient) {}

  listarBarberias() {
    return this.http.get<BarberiaAdmin[]>(RUTAS.plataforma.barberias)
  }

  registrarBarberia(datos: RegistroBarberia) {
    return this.http.post<BarberiaCreada>(RUTAS.plataforma.crearBarberia, datos, {
      409: 'Ese correo ya está registrado. Usa otro.',
    })
  }
}
