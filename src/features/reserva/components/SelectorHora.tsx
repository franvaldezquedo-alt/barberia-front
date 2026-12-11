import type { Turno } from '@/domain/models'
import { Button } from '@/shared/ui/Button'
import { OptionCard } from '@/shared/ui/OptionCard'
import { Vacio } from '@/shared/ui/Estados'

interface Props {
  turnos: Turno[]
  value: string | null
  onChange: (hora: string) => void
  onSiguienteDia?: () => void
}

const FRANJAS = [
  { nombre: 'Mañana', desde: '00:00', hasta: '12:00' },
  { nombre: 'Tarde', desde: '12:00', hasta: '18:00' },
  { nombre: 'Noche', desde: '18:00', hasta: '24:00' },
]

export function SelectorHora({ turnos, value, onChange, onSiguienteDia }: Props) {
  if (!turnos.length)
    return (
      <Vacio>
        <p>No quedan horas libres este día.</p>
        {onSiguienteDia && (
          <Button variant="ghost" size="sm" className="mt-4" onClick={onSiguienteDia}>
            Ver el día siguiente
          </Button>
        )}
      </Vacio>
    )

  return (
    <div className="space-y-4">
      {FRANJAS.map((f) => {
        const lista = turnos.filter((t) => t.hora >= f.desde && t.hora < f.hasta)
        if (!lista.length) return null
        return (
          <div key={f.nombre}>
            <h3 className="mb-2 text-sm font-bold text-suave">{f.nombre}</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
              {lista.map((t) => (
                <OptionCard
                  key={t.hora}
                  selected={t.hora === value}
                  onClick={() => onChange(t.hora)}
                  className="min-h-12 rounded-xl px-2 text-center! font-bold tabular-nums"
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
