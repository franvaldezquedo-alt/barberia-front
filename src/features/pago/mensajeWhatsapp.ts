import type { Cita } from '@/domain/models'
import { fechaLarga, moneda } from '@/shared/lib/format'
import { enlaceChat } from '@/shared/lib/whatsapp'

export function enlaceWhatsapp(numero: string, cita: Cita, operacion: string) {
  const texto = [
    `Hola, yapeé ${moneda(cita.adelanto)} para separar mi cita ${cita.codigo}.`,
    `${cita.servicio.nombre}, ${fechaLarga(cita.fecha)} a las ${cita.hora}.`,
    `A nombre de ${cita.cliente}.`,
    operacion && `N.º de operación: ${operacion}.`,
    'Adjunto la captura.',
  ]
    .filter(Boolean)
    .join('\n')
  return enlaceChat(numero, texto)
}
