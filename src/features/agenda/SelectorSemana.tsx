import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Cita } from '@/domain/models'
import { cn } from '@/shared/lib/cn'
import { aIso, fecha as formatear, fechaLarga, sumarDias } from '@/shared/lib/format'

export function lunesDe(iso: string) {
  const dia = new Date(`${iso}T00:00:00`).getDay()
  return sumarDias(iso, -((dia + 6) % 7))
}

interface Props {
  fecha: string
  citas: Cita[] // las de la semana, para marcar los días con citas
  onChange: (fecha: string) => void
}

/** Semana completa a lo ancho. Se queda arriba al desplazarse. */
export function SelectorSemana({ fecha, citas, onChange }: Props) {
  const hoy = aIso(new Date())
  const lunes = lunesDe(fecha)
  const conCitas = new Set(citas.map((c) => c.fecha))
  const flecha = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-suave hover:text-tinta'

  return (
    <div className="sticky top-0 z-10 -mx-4 mb-4 border-b border-borde bg-fondo px-4 pt-1 pb-3 sm:mx-0 sm:px-0">
      <div className="mb-1 flex items-center">
        <button type="button" aria-label="Semana anterior" className={cn(flecha, '-ml-2')} onClick={() => onChange(sumarDias(fecha, -7))}>
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <label className="relative flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 font-bold focus-within:outline-2 focus-within:outline-marca">
          <CalendarDays className="size-5 text-marca" aria-hidden />
          <span className="inline-block first-letter:uppercase">{formatear(fecha, { month: 'long', year: 'numeric' })}</span>
          <input
            type="date"
            aria-label="Ir a una fecha"
            value={fecha}
            onClick={(e) => e.currentTarget.showPicker?.()}
            onChange={(e) => e.target.value && onChange(e.target.value)}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
          />
        </label>
        <button type="button" disabled={fecha === hoy} onClick={() => onChange(hoy)} className="min-h-11 cursor-pointer rounded-xl px-3 text-sm font-bold text-marca disabled:opacity-40">
          Hoy
        </button>
        <button type="button" aria-label="Semana siguiente" className={cn(flecha, '-mr-2')} onClick={() => onChange(sumarDias(fecha, 7))}>
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i)).map((d) => {
          const elegido = d === fecha
          return (
            <button
              key={d}
              type="button"
              aria-pressed={elegido}
              aria-label={fechaLarga(d) + (conCitas.has(d) ? ', con citas' : '')}
              onClick={() => onChange(d)}
              className={cn(
                'flex min-h-15 cursor-pointer flex-col items-center justify-center rounded-xl',
                elegido ? 'bg-marca text-white' : d === hoy ? 'bg-marca-suave text-marca-oscura' : 'hover:bg-tarjeta',
              )}
            >
              <span className={cn('text-xs', !elegido && 'text-suave')}>{formatear(d, { weekday: 'short' }).slice(0, 3)}</span>
              <span className="text-lg leading-tight font-extrabold tabular-nums">{Number(d.slice(8))}</span>
              <span aria-hidden className={cn('mt-0.5 size-1.5 rounded-full', conCitas.has(d) && (elegido ? 'bg-white' : 'bg-marca'))} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
