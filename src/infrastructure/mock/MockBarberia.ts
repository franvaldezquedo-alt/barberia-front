import type { Cita, NuevaCita, Turno } from '@/domain/models'
import type {
  AgendaRepository,
  CatalogoRepository,
  CitaRepository,
  DisponibilidadRepository,
  SesionStore,
} from '@/domain/ports'
import { calcularAdelanto, ocupaHorario } from '@/domain/rules/pago'
import { horasLibres } from '@/domain/rules/horario'
import { baseDatos, type CitaGuardada } from './baseDatos'
import { SERVICIOS } from './data'

const espera = <T>(valor: T) => new Promise<T>((ok) => setTimeout(() => ok(valor), 250))

/** Backend simulado. Se reemplaza por los repositorios HTTP sin tocar la UI. */
export class MockBarberia
  implements CatalogoRepository, DisponibilidadRepository, CitaRepository, AgendaRepository
{
  constructor(private readonly sesion: SesionStore) {}

  listarBarberias() {
    return espera(baseDatos.barberias().map(({ slug, nombre }) => ({ slug, nombre })))
  }

  async obtenerBarberia(slug: string) {
    return (await this.listarBarberias()).find((b) => b.slug === slug) ?? null
  }

  listarServicios() {
    return espera(SERVICIOS)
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

  async crear(nueva: NuevaCita): Promise<Cita> {
    const turno = this.calcularTurnos(nueva.barberiaSlug, nueva.fecha, nueva.servicioId, nueva.barberoId).find(
      (t) => t.hora === nueva.hora,
    )
    if (!turno) throw new Error('Ese horario acaba de ocuparse. Elige otro.')

    const servicio = SERVICIOS.find((s) => s.id === nueva.servicioId)!
    const { slug, nombre, barberos, pago } = this.barberia(nueva.barberiaSlug)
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
      estado: 'PENDIENTE_PAGO',
      adelanto: calcularAdelanto(servicio.precio, pago.porcentajeAdelanto),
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

  listarPorFecha(fecha: string) {
    return espera(this.citasDe(this.slugDelPersonal(), fecha).sort((a, b) => a.hora.localeCompare(b.hora)))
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
    const servicio = SERVICIOS.find((s) => s.id === servicioId)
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
    const barberia = this.barberia(slug)
    // Solo la barbería de demostración trae citas de ejemplo.
    const ejemplos = (slug === 'la-esquina' ? ['10:00', '11:30', '16:00'] : []).map<Cita>((hora, i) => ({
      codigo: `DEMO${i}`,
      barberia: { slug, nombre: barberia.nombre },
      servicio: SERVICIOS[i],
      barbero: barberia.barberos[i],
      fecha,
      hora,
      cliente: `Cliente de ejemplo ${i + 1}`,
      celular: '',
      estado: 'CONFIRMADA',
      adelanto: 0,
      expiraEn: '',
    }))
    const reales = baseDatos
      .citas()
      .filter((c) => c.barberia.slug === slug && c.fecha === fecha && ocupaHorario(c.estado))
    return [...ejemplos, ...reales]
  }
}
