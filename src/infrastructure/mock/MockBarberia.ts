import type { Barbero, Cita, ConfigPago, EstadoManual, NuevaCita, Servicio, Turno } from '@/domain/models'
import type {
  AgendaRepository,
  CatalogoRepository,
  CitaRepository,
  DisponibilidadRepository,
  GestionRepository,
  SesionStore,
} from '@/domain/ports'
import { calcularAdelanto, ocupaHorario } from '@/domain/rules/pago'
import { horasLibres } from '@/domain/rules/horario'
import { baseDatos, type CitaGuardada } from './baseDatos'

const espera = <T>(valor: T) => new Promise<T>((ok) => setTimeout(() => ok(valor), 250))

/** Backend simulado. Se reemplaza por los repositorios HTTP sin tocar la UI. */
export class MockBarberia
  implements CatalogoRepository, DisponibilidadRepository, CitaRepository, AgendaRepository, GestionRepository
{
  constructor(private readonly sesion: SesionStore) {}

  listarBarberias() {
    return espera(baseDatos.barberias().map(({ slug, nombre }) => ({ slug, nombre })))
  }

  async obtenerBarberia(slug: string) {
    return (await this.listarBarberias()).find((b) => b.slug === slug) ?? null
  }

  listarServicios(slug: string) {
    return espera(this.barberia(slug).servicios)
  }

  listarBarberos(slug: string) {
    return espera(this.barberia(slug).barberos)
  }

  obtenerConfigPago(slug: string) {
    return espera(this.barberia(slug).pago)
  }

  listarTurnos(slug: string, fecha: string, servicioId: string, barberoId: string | null) {
    return espera(this.calcularTurnos(slug, fecha, servicioId, barberoId))
  }

  listarMias() {
    const s = this.sesion.obtener()
    if (s?.rol !== 'CLIENTE') return espera<Cita[]>([])
    return espera<Cita[]>(baseDatos.citas().filter((c) => c.cuenta === s.celular))
  }

  crear(nueva: NuevaCita): Promise<Cita> {
    return this.reservar(nueva, false)
  }

  async crearManual(nueva: NuevaCita): Promise<Cita> {
    return this.reservar({ ...nueva, barberiaSlug: this.slugDelPersonal() }, true)
  }

  private async reservar(nueva: NuevaCita, manual: boolean): Promise<Cita> {
    const turno = this.calcularTurnos(nueva.barberiaSlug, nueva.fecha, nueva.servicioId, nueva.barberoId).find(
      (t) => t.hora === nueva.hora,
    )
    if (!turno) throw new Error('Ese horario acaba de ocuparse. Elige otro.')

    const { slug, nombre, barberos, pago, servicios } = this.barberia(nueva.barberiaSlug)
    const servicio = servicios.find((s) => s.id === nueva.servicioId)!
    const sesion = this.sesion.obtener()
    const cita: CitaGuardada = {
      barberia: { slug, nombre },
      cuenta: sesion?.rol === 'CLIENTE' ? sesion.celular : undefined,
      codigo: Math.random().toString(36).slice(2, 8).toUpperCase(),
      servicio,
      barbero: barberos.find((b) => b.id === turno.barberoIds[0])!,
      fecha: nueva.fecha,
      hora: nueva.hora,
      cliente: nueva.cliente.trim(),
      celular: nueva.celular.replace(/\s/g, ''),
      estado: manual ? 'CONFIRMADA' : 'PENDIENTE_PAGO',
      adelanto: manual ? 0 : calcularAdelanto(servicio.precio, pago.porcentajeAdelanto),
      expiraEn: new Date(Date.now() + pago.minutosParaPagar * 60_000).toISOString(),
    }
    baseDatos.guardarCitas([...baseDatos.citas(), cita])
    return espera(cita)
  }

  buscarPorCodigo(codigo: string) {
    return espera(baseDatos.citas().find((c) => c.codigo === codigo) ?? null)
  }

  async anular(codigo: string) {
    this.actualizar(codigo, { estado: 'ANULADA' })
    await espera(null)
  }

  async reportarPago(codigo: string, operacion: string) {
    const cita = baseDatos.citas().find((c) => c.codigo === codigo)
    if (cita?.estado !== 'PENDIENTE_PAGO') {
      throw new Error('La reserva ya venció o cambió de estado. Vuelve a reservar.')
    }
    this.actualizar(codigo, { estado: 'EN_REVISION', operacion })
    await espera(null)
  }

  listarPorValidar() {
    const slug = this.slugDelPersonal()
    const pendientes = baseDatos
      .citas()
      .filter((c) => c.barberia.slug === slug)
      .filter((c) => c.estado === 'EN_REVISION' || c.estado === 'PENDIENTE_PAGO')
    return espera<Cita[]>(pendientes.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)))
  }

  async confirmarPago(codigo: string) {
    this.actualizar(codigo, { estado: 'CONFIRMADA' })
    await espera(null)
  }

  async rechazarPago(codigo: string) {
    await this.anular(codigo)
  }

  async cambiarEstado(codigo: string, estado: EstadoManual) {
    const cita = baseDatos.citas().find((c) => c.codigo === codigo && c.barberia.slug === this.slugDelPersonal())
    if (!cita) throw new Error('No encontramos esa cita.')
    this.actualizar(codigo, { estado })
    await espera(null)
  }

  listarEntre(desde: string, hasta: string) {
    const slug = this.slugDelPersonal()
    const citas = baseDatos
      .citas()
      .filter((c) => c.barberia.slug === slug && c.fecha >= desde && c.fecha <= hasta && ocupaHorario(c.estado))
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
    return espera<Cita[]>(citas)
  }

  async guardarServicio(servicio: Servicio) {
    const slug = this.slugDelPersonal()
    baseDatos.cambiarBarberia(slug, { servicios: guardarEn(this.barberia(slug).servicios, servicio) })
    await espera(null)
  }

  async eliminarServicio(id: string) {
    const slug = this.slugDelPersonal()
    baseDatos.cambiarBarberia(slug, { servicios: quitarDe(this.barberia(slug).servicios, id) })
    await espera(null)
  }

  async guardarBarbero(barbero: Barbero) {
    const slug = this.slugDelPersonal()
    baseDatos.cambiarBarberia(slug, { barberos: guardarEn(this.barberia(slug).barberos, barbero) })
    await espera(null)
  }

  async eliminarBarbero(id: string) {
    const slug = this.slugDelPersonal()
    baseDatos.cambiarBarberia(slug, { barberos: quitarDe(this.barberia(slug).barberos, id) })
    await espera(null)
  }

  async guardarConfigPago(pago: ConfigPago) {
    baseDatos.cambiarBarberia(this.slugDelPersonal(), { pago })
    await espera(null)
  }

  // Igual que hará la API: la barbería sale de la sesión, no de lo que pida la pantalla.
  private slugDelPersonal(): string {
    const slug = this.sesion.obtener()?.barberiaSlug
    if (!slug) throw new Error('Inicia sesión como personal de la barbería.')
    return slug
  }

  private barberia(slug: string) {
    const encontrada = baseDatos.barberias().find((b) => b.slug === slug)
    if (!encontrada) throw new Error('No encontramos esa barbería.')
    return encontrada
  }

  private calcularTurnos(slug: string, fecha: string, servicioId: string, barberoId: string | null): Turno[] {
    const servicio = this.barberia(slug).servicios.find((s) => s.id === servicioId)
    if (!servicio) return []
    const citas = this.citasDe(slug, fecha)
    const turnos = new Map<string, string[]>()

    for (const barbero of this.barberia(slug).barberos.filter((b) => !barberoId || b.id === barberoId)) {
      const ocupados = citas
        .filter((c) => c.barbero.id === barbero.id)
        .map((c) => ({ inicio: c.hora, duracionMin: c.servicio.duracionMin }))
      for (const hora of horasLibres(servicio.duracionMin, ocupados)) {
        turnos.set(hora, [...(turnos.get(hora) ?? []), barbero.id])
      }
    }

    const ahora = Date.now()
    return [...turnos]
      .filter(([hora]) => new Date(`${fecha}T${hora}:00`).getTime() > ahora)
      .map(([hora, barberoIds]) => ({ hora, barberoIds }))
      .sort((a, b) => a.hora.localeCompare(b.hora))
  }

  private actualizar(codigo: string, cambios: Partial<Cita>) {
    baseDatos.guardarCitas(baseDatos.citas().map((c) => (c.codigo === codigo ? { ...c, ...cambios } : c)))
  }

  private citasDe(slug: string, fecha: string): Cita[] {
    return baseDatos
      .citas()
      .filter((c) => c.barberia.slug === slug && c.fecha === fecha && ocupaHorario(c.estado))
  }
}

const guardarEn = <T extends { id: string }>(lista: T[], item: T): T[] =>
  item.id
    ? lista.map((x) => (x.id === item.id ? item : x))
    : [...lista, { ...item, id: Math.random().toString(36).slice(2, 10) }]

function quitarDe<T extends { id: string }>(lista: T[], id: string): T[] {
  if (lista.length <= 1) throw new Error('Debe quedar al menos uno.')
  return lista.filter((x) => x.id !== id)
}
