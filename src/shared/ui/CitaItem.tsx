import type { ReactNode } from 'react'
import type { Cita } from '@/domain/models'
import { cn } from '@/shared/lib/cn'
import { EstadoCitaBadge } from './EstadoCitaBadge'

interface Props {
  cita: Cita
  titulo: string
  detalle: string
  accion?: ReactNode
}

export function CitaItem({ cita, titulo, detalle, accion }: Props) {
  const inactiva = cita.estado === 'ANULADA' || cita.estado === 'EXPIRADA'
  return (
    <li className={cn('tarjeta p-4', inactiva && 'opacity-70')}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:flex-nowrap">
        <time className="w-14 shrink-0 text-xl font-extrabold tabular-nums">{cita.hora}</time>
        <p className="order-last w-full font-bold sm:order-none sm:w-auto sm:flex-1 wrap-break-word">{titulo}</p>
        <span className="ml-auto"><EstadoCitaBadge estado={cita.estado} /></span>
      </div>
      <p className="mt-1 text-sm text-suave wrap-break-word first-letter:uppercase sm:ml-18">{detalle}</p>
      {!inactiva && accion && <div className="mt-4 grid auto-cols-fr grid-flow-col gap-2 sm:flex sm:justify-end">{accion}</div>}
    </li>
  )
}
