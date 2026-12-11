import type { ReactNode } from 'react'

export function Paso({ numero, titulo, children }: { numero: number; titulo: string; children: ReactNode }) {
  return (
    <section aria-label={titulo}>
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl">
        <span className="grid size-8 place-items-center rounded-full bg-laton font-sans text-sm font-bold text-noche">
          {numero}
        </span>
        {titulo}
      </h2>
      {children}
    </section>
  )
}
