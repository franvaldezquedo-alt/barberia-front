import type { Barbero } from '@/domain/models'
import { OptionCard } from '@/shared/ui/OptionCard'

interface Props {
  barberos: Barbero[]
  value: string | null
  onChange: (id: string | null) => void
}

export function SelectorBarbero({ barberos, value, onChange }: Props) {
  const opciones = [
    { id: null, nombre: 'Cualquiera', especialidad: 'El primero libre' },
    ...barberos,
  ]
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {opciones.map((b) => (
        <OptionCard
          key={b.id ?? 'todos'}
          selected={b.id === value}
          onClick={() => onChange(b.id)}
          className="flex flex-col items-center text-center"
        >
          <span aria-hidden className="mb-2 grid size-14 place-items-center rounded-full bg-musgo font-display text-2xl text-laton-claro">
            {b.id ? b.nombre[0] : '✦'}
          </span>
          <span className="font-bold">{b.nombre}</span>
          <span className="text-xs text-niebla">{b.especialidad}</span>
        </OptionCard>
      ))}
    </div>
  )
}
