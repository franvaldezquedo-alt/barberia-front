import type { ReactNode } from 'react'
import type { Cita, EstadoCita } from '@/domain/models'
import { cn } from '@/shared/lib/cn'

interface Props {
  cita: Cita
  titulo: string
  detalle: string
  accion?: ReactNode
}

const ESTADOS: Record<EstadoCita, [string, string]> = {
  PENDIENTE_PAGO: ['Falta pagar', 'text-laton-claro'],
  EN_REVISION: ['Pago por validar', 'text-laton-claro'],
  CONFIRMADA: ['Confirmada', 'text-emerald-300'],
  ANULADA: ['Anulada', 'text-cuero'],
  EXPIRADA: ['Vencida', 'text-cuero'],
}

export function CitaItem({ cita, titulo, detalle, accion }: Props) {
  const [etiqueta, color] = ESTADOS[cita.estado]
  const inactiva = cita.estado === 'ANULADA' || cita.estado === 'EXPIRADA'
  return (
    <li className={cn('flex flex-wrap items-center gap-4 rounded-2xl border border-musgo bg-pino p-4', inactiva && 'opacity-60')}>
      <time className="w-16 font-display text-2xl text-laton-claro">{cita.hora}</time>
      <div className="min-w-0 flex-1">
        <p className="font-bold">{titulo}</p>
        <p className="text-sm text-niebla first-letter:uppercase">{detalle}</p>
      </div>
      <span className={cn('text-sm font-semibold', color)}>{etiqueta}</span>
      {!inactiva && accion && <div className="flex w-full flex-wrap justify-end gap-2">{accion}</div>}
    </li>
  )
}
