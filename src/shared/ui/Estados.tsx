import type { ReactNode } from 'react'
import { Button } from './Button'

export function Cargando() {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Cargando…</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-borde/60 motion-reduce:animate-none" />
      ))}
    </div>
  )
}

export function ErrorCarga({ mensaje, onRetry }: { mensaje: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-peligro-suave p-5">
      <p className="mb-3 font-semibold text-peligro">{mensaje}</p>
      <Button variant="ghost" size="sm" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  )
}

export function MensajeError({ children }: { children: ReactNode }) {
  if (!children) return null
  return <p role="alert" className="rounded-xl bg-peligro-suave px-4 py-3 text-sm font-semibold text-peligro">{children}</p>
}

export function Vacio({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-borde bg-tarjeta p-8 text-center text-suave">{children}</div>
}
