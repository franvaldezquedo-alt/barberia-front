import { aIso, fecha, fechaLarga } from '@/shared/lib/format'
import { OptionCard } from '@/shared/ui/OptionCard'

interface Props {
  dias: string[]
  value: string
  onChange: (fecha: string) => void
}

export function SelectorFecha({ dias, value, onChange }: Props) {
  const hoy = aIso(new Date())
  return (
    <div className="flex snap-x gap-2 overflow-x-auto p-1 pb-3">
      {dias.map((d) => (
        <OptionCard
          key={d}
          selected={d === value}
          onClick={() => onChange(d)}
          aria-label={fechaLarga(d)}
          className="w-18 shrink-0 snap-start px-2 py-3 text-center!"
        >
          <span className="block text-xs text-suave capitalize">{d === hoy ? 'Hoy' : fecha(d, { weekday: 'short' })}</span>
          <span className="block text-2xl font-extrabold">{Number(d.slice(8))}</span>
          <span className="block text-xs text-suave capitalize">{fecha(d, { month: 'short' })}</span>
        </OptionCard>
      ))}
    </div>
  )
}
