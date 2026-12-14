// Contratos que la interfaz necesita. La UI depende de esto, nunca de HTTP ni del navegador (DIP).
// Están separados para que cada pantalla reciba solo lo que usa (ISP).
import type {
  Barberia,
  BarberiaAdmin,
  BarberiaCreada,
  Barbero,
  Cita,
  CitaManual,
  ConfigPago,
  EstadoManual,
  MiBarberia,
  NuevaCita,
  RegistroBarberia,
  RegistroCliente,
  Servicio,
  Sesion,
  Turno,
} from '../models'

export interface CatalogoRepository {
  listarBarberias(): Promise<Barberia[]>
  obtenerBarberia(slug: string): Promise<Barberia | null>
  listarServicios(slug: string): Promise<Servicio[]>
  listarBarberos(slug: string): Promise<Barbero[]>
  obtenerConfigPago(slug: string): Promise<ConfigPago>
}

export interface DisponibilidadRepository {
  listarTurnos(slug: string, fecha: string, servicioId: string, barberoId: string | null): Promise<Turno[]>
}

export interface CitaRepository {
  crear(cita: NuevaCita): Promise<Cita>
  listarMias(): Promise<Cita[]> // del cliente con sesión
  buscarPorCodigo(codigo: string): Promise<Cita | null>
  anular(codigo: string): Promise<void>
  reportarPago(codigo: string, operacion: string): Promise<void>
}

/** Citas de la barbería del personal con sesión. */
export interface AgendaRepository {
  /** Citas vigentes entre dos fechas, ambas incluidas. */
  listarEntre(desde: string, hasta: string): Promise<Cita[]>
  listarPorValidar(): Promise<Cita[]>
  listarTurnos(fecha: string, servicioId: string, barberoId: string | null): Promise<Turno[]>
  confirmarPago(codigo: string): Promise<void>
  rechazarPago(codigo: string): Promise<void>
  /** Cita tomada por teléfono o en el local: nace confirmada y sin adelanto. */
  crearManual(cita: CitaManual): Promise<Cita>
  cambiarEstado(codigo: string, estado: EstadoManual): Promise<void>
}

/** Configuración de la barbería del personal con sesión. Un id vacío significa "nuevo". */
export interface GestionRepository {
  obtenerBarberia(): Promise<MiBarberia>
  listarServicios(): Promise<Servicio[]>
  guardarServicio(servicio: Servicio): Promise<void>
  eliminarServicio(id: string): Promise<void>
  listarBarberos(): Promise<Barbero[]>
  guardarBarbero(barbero: Barbero): Promise<void>
  eliminarBarbero(id: string): Promise<void>
  obtenerConfigPago(): Promise<ConfigPago>
  guardarConfigPago(config: ConfigPago): Promise<void>
}

export interface AuthRepository {
  iniciarSesion(correo: string, clave: string): Promise<Sesion>
  registrarCliente(datos: RegistroCliente): Promise<Sesion>
}

/** Alta de barberías. Solo para el rol ADMIN_PLATAFORMA: no abre sesión, crea la cuenta del dueño. */
export interface PlataformaRepository {
  listarBarberias(): Promise<BarberiaAdmin[]>
  registrarBarberia(datos: RegistroBarberia): Promise<BarberiaCreada>
}

export interface SesionStore {
  /** Devuelve siempre el mismo objeto mientras la sesión no cambie. */
  obtener(): Sesion | null
  guardar(sesion: Sesion): void
  borrar(): void
  /** Avisa de cada cambio. Devuelve la función para dejar de escuchar. */
  suscribir(alCambiar: () => void): () => void
}

/** Códigos de las citas hechas desde este dispositivo (el cliente no tiene cuenta). */
export interface MisCodigosStore {
  listar(): string[]
  agregar(codigo: string): void
}
