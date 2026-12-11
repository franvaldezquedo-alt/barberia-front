import { fecha as formatear, fechaLarga, moneda } from '@/shared/lib/format'

/** Barras de una sola serie, con el monto escrito sobre cada una. */
export function GraficoSemana({ dias }: { dias: { fecha: string; total: number }[] }) {
  const maximo = Math.max(...dias.map((d) => d.total), 1)
  return (
    <ul className="flex h-40 gap-1.5">
      {dias.map((d, i) => (
        <li
          key={d.fecha}
          title={`${fechaLarga(d.fecha)}: ${moneda(d.total)}`}
          aria-label={`${fechaLarga(d.fecha)}: ${moneda(d.total)}`}
          className="group flex min-w-0 flex-1 flex-col items-center gap-1 text-xs"
        >
          <div className="flex w-full flex-1 flex-col items-center justify-end border-b border-borde">
            <span className="mb-1 font-bold tabular-nums">{d.total || ''}</span>
            <span className="w-5 rounded-t bg-marca group-hover:bg-marca-oscura" style={{ height: `${(d.total / maximo) * 80}%` }} />
          </div>
          <span className={i === dias.length - 1 ? 'font-bold' : 'text-suave'}>
            {i === dias.length - 1 ? 'Hoy' : formatear(d.fecha, { weekday: 'short' })}
          </span>
        </li>
      ))}
    </ul>
  )
}
