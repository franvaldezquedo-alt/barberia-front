import type { Barbero, ConfigPago, MiBarberia, Servicio } from '@/domain/models'
import type { GestionRepository } from '@/domain/ports'
import type { HttpClient } from '../HttpClient'
import { RUTAS } from '../rutas'

export class HttpGestionRepository implements GestionRepository {
  constructor(private readonly http: HttpClient) {}

  obtenerBarberia() {
    return this.http.get<MiBarberia>(RUTAS.gestion.barberia)
  }

  listarServicios() {
    return this.http.get<Servicio[]>(RUTAS.gestion.servicios)
  }

  guardarServicio({ id, ...datos }: Servicio) {
    return id
      ? this.http.put<void>(RUTAS.gestion.servicio(id), datos)
      : this.http.post<void>(RUTAS.gestion.servicios, datos)
  }

  eliminarServicio(id: string) {
    return this.http.delete<void>(RUTAS.gestion.servicio(id))
  }

  listarBarberos() {
    return this.http.get<Barbero[]>(RUTAS.gestion.barberos)
  }

  guardarBarbero({ id, ...datos }: Barbero) {
    return id
      ? this.http.put<void>(RUTAS.gestion.barbero(id), datos)
      : this.http.post<void>(RUTAS.gestion.barberos, datos)
  }

  eliminarBarbero(id: string) {
    return this.http.delete<void>(RUTAS.gestion.barbero(id))
  }

  obtenerConfigPago() {
    return this.http.get<ConfigPago>(RUTAS.gestion.configPago)
  }

  guardarConfigPago(config: ConfigPago) {
    return this.http.put<void>(RUTAS.gestion.configPago, config)
  }
}
