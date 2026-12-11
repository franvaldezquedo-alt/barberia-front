import { Clock } from 'lucide-react'
import type { Servicio } from '@/domain/models'
import { moneda } from '@/shared/lib/format'
import { OptionCard } from '@/shared/ui/OptionCard'

interface Props {
  servicios: Servicio[]
  value: string | null
  onChange: (id: string) => void
}

export function SelectorServicio({ servicios, value, onChange }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {servicios.map((s) => (
        <OptionCard key={s.id} selected={s.id === value} onClick={() => onChange(s.id)} className="flex flex-col">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-display text-xl">{s.nombre}</span>
            <span className="font-bold whitespace-nowrap text-laton-claro">{moneda(s.precio)}</span>
          </span>
          <span className="mt-1 flex-1 text-sm text-niebla">{s.descripcion}</span>
          <span className="mt-3 flex items-center gap-1.5 text-xs text-niebla">
            <Clock className="size-3.5" aria-hidden /> {s.duracionMin} min
          </span>
        </OptionCard>
      ))}
    </div>
  )
}
