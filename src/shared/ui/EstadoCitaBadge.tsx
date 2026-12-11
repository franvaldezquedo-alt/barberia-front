import type { EstadoCita } from '@/domain/models'
import { cn } from '@/shared/lib/cn'

const ESTADOS: Record<EstadoCita, [string, string]> = {
  PENDIENTE_PAGO: ['Falta pagar', 'bg-ambar-suave text-ambar'],
  EN_REVISION: ['Pago en revisión', 'bg-ambar-suave text-ambar'],
  CONFIRMADA: ['Confirmada', 'bg-marca-suave text-marca-oscura'],
  ATENDIDA: ['Atendida', 'bg-fondo text-suave'],
  NO_ASISTIO: ['No vino', 'bg-peligro-suave text-peligro'],
  ANULADA: ['Anulada', 'bg-peligro-suave text-peligro'],
  EXPIRADA: ['Vencida', 'bg-peligro-suave text-peligro'],
}

export function EstadoCitaBadge({ estado }: { estado: EstadoCita }) {
  const [texto, color] = ESTADOS[estado]
  return <span className={cn('rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap', color)}>{texto}</span>
}
