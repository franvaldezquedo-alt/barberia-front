import type { ReactNode } from 'react'
import { fechaLarga, moneda } from '@/shared/lib/format'

interface Props {
  servicio?: string
  barbero: string
  fecha: string
  hora: string | null
  precio?: number
  children: ReactNode
}

export function ResumenCita({ servicio, barbero, fecha, hora, precio, children }: Props) {
  const filas = [
    ['Servicio', servicio ?? 'Por elegir'],
    ['Barbero', barbero],
    ['Día', fechaLarga(fecha)],
    ['Hora', hora ?? 'Por elegir'],
  ]
  return (
    <aside className="rounded-3xl border border-musgo bg-pino p-6 lg:sticky lg:top-6">
      <h2 className="mb-4 font-display text-2xl">Tu cita</h2>
      <dl className="space-y-2 text-sm">
        {filas.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-niebla">{k}</dt>
            <dd className="text-right font-semibold first-letter:uppercase">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="my-5 flex justify-between border-t border-dashed border-musgo pt-4 font-display text-2xl">
        <span>Total</span>
        <span className="text-laton-claro">{precio === undefined ? 'S/ —' : moneda(precio)}</span>
      </div>
      {children}
    </aside>
  )
}
