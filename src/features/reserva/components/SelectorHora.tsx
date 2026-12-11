import type { Turno } from '@/domain/models'
import { OptionCard } from '@/shared/ui/OptionCard'
import { Vacio } from '@/shared/ui/Estados'

interface Props {
  turnos: Turno[]
  value: string | null
  onChange: (hora: string) => void
}

const FRANJAS = [
  { nombre: 'Mañana', desde: '00:00', hasta: '12:00' },
  { nombre: 'Tarde', desde: '12:00', hasta: '18:00' },
  { nombre: 'Noche', desde: '18:00', hasta: '24:00' },
]

export function SelectorHora({ turnos, value, onChange }: Props) {
  if (!turnos.length) return <Vacio>No quedan horas libres este día. Prueba con otra fecha.</Vacio>

  return (
    <div className="space-y-4">
      {FRANJAS.map((f) => {
        const lista = turnos.filter((t) => t.hora >= f.desde && t.hora < f.hasta)
        if (!lista.length) return null
        return (
          <div key={f.nombre}>
            <h3 className="mb-2 text-sm font-semibold text-niebla">{f.nombre}</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
              {lista.map((t) => (
                <OptionCard
                  key={t.hora}
                  selected={t.hora === value}
                  onClick={() => onChange(t.hora)}
                  className="rounded-full px-2 py-2.5 text-center! font-semibold tabular-nums"
                >
                  {t.hora}
                </OptionCard>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
