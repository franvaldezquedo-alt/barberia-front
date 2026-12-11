import { ChevronRight, Users } from 'lucide-react'
import type { Barbero } from '@/domain/models'
import { OptionCard } from '@/shared/ui/OptionCard'

interface Props {
  barberos: Barbero[]
  value: string | null
  onChange: (id: string | null) => void
}

export function SelectorBarbero({ barberos, value, onChange }: Props) {
  const opciones = [{ id: null, nombre: 'Cualquiera', especialidad: 'Verás más horas disponibles' }, ...barberos]
  return (
    <div className="grid gap-3">
      {opciones.map((b) => (
        <OptionCard key={b.id ?? 'todos'} selected={b.id === value} onClick={() => onChange(b.id)} className="flex items-center gap-4 p-4">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-marca-suave text-lg font-extrabold text-marca">
            {b.id ? b.nombre[0] : <Users className="size-6" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">{b.nombre}</span>
            <span className="block text-sm text-suave">{b.especialidad}</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-suave" aria-hidden />
        </OptionCard>
      ))}
    </div>
  )
}
