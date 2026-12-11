import type {
  Barberia,
  Barbero,
  Cita,
  ConfigPago,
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
  listarPorFecha(fecha: string) {
    return this.http.get<Cita[]>(`/agenda?fecha=${fecha}`)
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
}

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}
  iniciarSesion(usuario: string, clave: string) {
    return this.http.post<Sesion>('/auth/login', { usuario, clave })
  }
  registrarCliente(datos: RegistroCliente) {
    return this.http.post<Sesion>('/auth/registro-cliente', datos)
  }
  registrarBarberia(datos: RegistroBarberia) {
    return this.http.post<Sesion>('/auth/registro-barberia', datos)
  }
}
