import type { Cita } from '@/domain/models'
import { HORARIO } from '@/domain/rules/horario'
import { calcularAdelanto } from '@/domain/rules/pago'
import { aIso, sumarDias } from '@/shared/lib/format'
import type { BarberiaRegistrada } from './baseDatos'
import { SERVICIOS } from './data'

const CLIENTES = ['Ana', 'Bruno', 'Carla', 'Daniel', 'Elena', 'Fabián', 'Gabriel'].map((n) => `${n} (ejemplo)`)
const HORAS = ['10:00', '11:30', '15:00', '16:30', '18:00']
const DIAS_ATRAS = 27

/** Historial ficticio de la barbería de demo. Sin celulares, para no escribirle a nadie por error. */
export function crearEjemplos({ slug, nombre, barberos, pago }: BarberiaRegistrada): Cita[] {
  const hoy = aIso(new Date())
  const citas: Cita[] = []
  let hayPorValidar = false

  for (let d = -DIAS_ATRAS; d <= 3; d++) {
    const fecha = sumarDias(hoy, d)
    if (new Date(`${fecha}T00:00:00`).getDay() === HORARIO.diaCerrado) continue
    const n = d + DIAS_ATRAS

    HORAS.slice(0, 3 + (n % 3)).forEach((hora, i) => {
      const servicio = SERVICIOS[(n + i * 3) % SERVICIOS.length]
      const porValidar = d > 0 && !hayPorValidar
      if (porValidar) hayPorValidar = true
      citas.push({
        codigo: `DEMO-${fecha}-${i}`,
        barberia: { slug, nombre },
        servicio,
        barbero: barberos[i % barberos.length],
        fecha,
        hora,
        cliente: CLIENTES[(n * 2 + i) % CLIENTES.length],
        celular: '',
        estado: d < 0 ? ((n * 7 + i) % 13 === 0 ? 'NO_ASISTIO' : 'ATENDIDA') : porValidar ? 'EN_REVISION' : 'CONFIRMADA',
        adelanto: calcularAdelanto(servicio.precio, pago.porcentajeAdelanto),
        expiraEn: '',
        operacion: porValidar ? '00123456' : undefined,
      })
    })
  }
  return citas
}
