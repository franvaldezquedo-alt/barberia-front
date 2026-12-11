import type {
  Barberia,
  BarberiaAdmin,
  Barbero,
  Cita,
  ConfigPago,
  EstadoManual,
  NuevaCita,
  RegistroBarberia,
  RegistroCliente,
  Servicio,
  Sesion,
  Turno,
} from '@/domain/models'
import type {
  AgendaRepository,
  AuthRepository,
  CatalogoRepository,
  CitaRepository,
  DisponibilidadRepository,
  GestionRepository,
  PlataformaRepository,
} from '@/domain/ports'
import { ApiError, type HttpClient } from './HttpClient'

const base = (slug: string) => `/barberias/${encodeURIComponent(slug)}`

export class HttpCatalogoRepository implements CatalogoRepository {
  constructor(private readonly http: HttpClient) {}
  listarBarberias() {
    return this.http.get<Barberia[]>('/barberias')
  }
  async obtenerBarberia(slug: string) {
    try {
      return await this.http.get<Barberia>(base(slug))
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null
      throw e
    }
  }
  listarServicios(slug: string) {
    return this.http.get<Servicio[]>(`${base(slug)}/servicios`)
  }
  listarBarberos(slug: string) {
    return this.http.get<Barbero[]>(`${base(slug)}/barberos`)
  }
  obtenerConfigPago(slug: string) {
    return this.http.get<ConfigPago>(`${base(slug)}/config-pago`)
  }
}

export class HttpDisponibilidadRepository implements DisponibilidadRepository {
  constructor(private readonly http: HttpClient) {}
  listarTurnos(slug: string, fecha: string, servicioId: string, barberoId: string | null) {
    const params = new URLSearchParams({ fecha, servicioId })
    if (barberoId) params.set('barberoId', barberoId)
    return this.http.get<Turno[]>(`${base(slug)}/disponibilidad?${params}`)
  }
}

export class HttpCitaRepository implements CitaRepository {
  constructor(private readonly http: HttpClient) {}
  crear(cita: NuevaCita) {
    return this.http.post<Cita>('/citas', cita)
  }
  listarMias() {
    return this.http.get<Cita[]>('/clientes/yo/citas')
  }
  async buscarPorCodigo(codigo: string) {
    try {
      return await this.http.get<Cita>(`/citas/${encodeURIComponent(codigo)}`)
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null
      throw e
    }
  }
  anular(codigo: string) {
    return this.http.post<void>(`/citas/${encodeURIComponent(codigo)}/anulacion`)
  }
  reportarPago(codigo: string, operacion: string) {
    return this.http.post<void>(`/citas/${encodeURIComponent(codigo)}/pago-reportado`, { operacion })
  }
}

export class HttpAgendaRepository implements AgendaRepository {
  constructor(private readonly http: HttpClient) {}
  listarEntre(desde: string, hasta: string) {
    return this.http.get<Cita[]>(`/agenda?desde=${desde}&hasta=${hasta}`)
  }
  listarPorValidar() {
    return this.http.get<Cita[]>('/agenda/por-validar')
  }
  confirmarPago(codigo: string) {
    return this.http.post<void>(`/agenda/citas/${encodeURIComponent(codigo)}/confirmacion-pago`)
  }
  rechazarPago(codigo: string) {
    return this.http.post<void>(`/agenda/citas/${encodeURIComponent(codigo)}/rechazo-pago`)
  }
  crearManual(cita: NuevaCita) {
    return this.http.post<Cita>('/agenda/citas', cita)
  }
  cambiarEstado(codigo: string, estado: EstadoManual) {
    return this.http.put<void>(`/agenda/citas/${encodeURIComponent(codigo)}/estado`, { estado })
  }
}

export class HttpGestionRepository implements GestionRepository {
  constructor(private readonly http: HttpClient) {}
  guardarServicio(servicio: Servicio) {
    return this.guardar('servicios', servicio)
  }
  eliminarServicio(id: string) {
    return this.http.delete<void>(`/gestion/servicios/${encodeURIComponent(id)}`)
  }
  guardarBarbero(barbero: Barbero) {
    return this.guardar('barberos', barbero)
  }
  eliminarBarbero(id: string) {
    return this.http.delete<void>(`/gestion/barberos/${encodeURIComponent(id)}`)
  }
  guardarConfigPago(config: ConfigPago) {
    return this.http.put<void>('/gestion/config-pago', config)
  }
  private guardar(recurso: string, { id, ...datos }: Servicio | Barbero) {
    return id
      ? this.http.put<void>(`/gestion/${recurso}/${encodeURIComponent(id)}`, datos)
      : this.http.post<void>(`/gestion/${recurso}`, datos)
  }
}

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}
  iniciarSesion(usuario: string, clave: string) {
    return this.http.post<Sesion>('/auth/login', { usuario, clave })
  }
  registrarCliente(datos: RegistroCliente) {
    return this.http.post<Sesion>('/auth/registro-cliente', datos)
  }
}

export class HttpPlataformaRepository implements PlataformaRepository {
  constructor(private readonly http: HttpClient) {}
  listarBarberias() {
    return this.http.get<BarberiaAdmin[]>('/admin/barberias')
  }
  registrarBarberia(datos: RegistroBarberia) {
    return this.http.post<BarberiaAdmin>('/admin/barberias', datos)
  }
}
