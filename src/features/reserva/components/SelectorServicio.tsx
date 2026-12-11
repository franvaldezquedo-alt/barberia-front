import { ChevronRight } from 'lucide-react'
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
    <div className="grid gap-3">
      {servicios.map((s) => (
        <OptionCard key={s.id} selected={s.id === value} onClick={() => onChange(s.id)} className="flex items-center gap-4 p-4">
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">{s.nombre}</span>
            <span className="block text-sm text-suave">{s.descripcion}</span>
          </span>
          <span className="text-right whitespace-nowrap">
            <span className="block text-lg font-extrabold">{moneda(s.precio)}</span>
            <span className="block text-sm text-suave">{s.duracionMin} min</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-suave" aria-hidden />
        </OptionCard>
      ))}
    </div>
  )
}
