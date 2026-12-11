import type { Cita, EstadoCita } from '../models'

export const calcularAdelanto = (precio: number, porcentaje: number) =>
  Math.round((precio * porcentaje) / 100)

/** Una cita sin pagar expira sola; en revisión ya no expira. */
export const estadoVigente = (cita: Pick<Cita, 'estado' | 'expiraEn'>, ahora = Date.now()): EstadoCita =>
  cita.estado === 'PENDIENTE_PAGO' && Date.parse(cita.expiraEn) <= ahora ? 'EXPIRADA' : cita.estado

export const ocupaHorario = (estado: EstadoCita) => estado !== 'ANULADA' && estado !== 'EXPIRADA'
