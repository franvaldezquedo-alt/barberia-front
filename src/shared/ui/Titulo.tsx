import type { ReactNode } from 'react'

export function Titulo({ children, detalle, accion }: { children: ReactNode; detalle?: ReactNode; accion?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">{children}</h1>
        {detalle && <p className="mt-1 text-suave">{detalle}</p>}
      </div>
      {accion}
    </div>
  )
}
