import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/shared/lib/cn'

export interface EnlaceNav {
  to: string
  label: string
  icono: LucideIcon
  aviso?: number
}

export function Aviso({ n }: { n?: number }) {
  if (!n) return null
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-peligro px-1 text-xs font-bold text-white">
      {n}
      <span className="sr-only"> pendientes</span>
    </span>
  )
}

/** Menú fijo al pie, al alcance del pulgar. Solo en celular. */
export function NavInferior({ enlaces }: { enlaces: EnlaceNav[] }) {
  return (
    <nav aria-label="Menú" className="fixed inset-x-0 bottom-0 z-10 flex border-t border-borde bg-tarjeta pb-[env(safe-area-inset-bottom)] md:hidden">
      {enlaces.map(({ to, label, icono: Icono, aviso }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            cn('relative flex min-w-0 flex-1 flex-col items-center gap-1 py-2.5 text-xs font-bold', isActive ? 'text-marca' : 'text-suave')
          }
        >
          <Icono className="size-6" aria-hidden />
          {label}
          <span className="absolute top-1 left-1/2 ml-1.5">
            <Aviso n={aviso} />
          </span>
        </NavLink>
      ))}
    </nav>
  )
}
