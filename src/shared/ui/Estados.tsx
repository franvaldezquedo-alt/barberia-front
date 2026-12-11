import type { ReactNode } from 'react'
import { Button } from './Button'

export function Cargando() {
  return (
    <div role="status" className="grid gap-3 sm:grid-cols-2">
      <span className="sr-only">Cargando…</span>
      {[0, 1].map((i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-pino motion-reduce:animate-none" />
      ))}
    </div>
  )
}

export function ErrorCarga({ mensaje, onRetry }: { mensaje: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-cuero/50 p-5">
      <p className="mb-3 text-cuero">{mensaje}</p>
      <Button variant="ghost" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  )
}

export function Vacio({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-musgo p-8 text-center text-niebla">
      {children}
    </div>
  )
}
