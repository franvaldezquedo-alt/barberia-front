import { Scissors } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { esPersonal, useAuth } from '@/features/auth/AuthContext'
import { cn } from '@/shared/lib/cn'

const ENLACES = [
  { to: '/', label: 'Reservar' },
  { to: '/mis-citas', label: 'Mis citas' },
]

export function Header() {
  const { sesion, cerrar } = useAuth()
  const enlaces = [
    ...ENLACES,
    esPersonal(sesion)
      ? { to: '/agenda', label: 'Agenda' }
      : !sesion && { to: '/ingresar', label: 'Ingresar' },
  ].filter((e) => !!e)

  return (
    <header className="border-b border-musgo/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full border border-laton text-laton">
            <Scissors className="size-5" aria-hidden />
          </span>
          <span className="font-display text-xl">La Silla</span>
        </Link>
        <nav className="flex gap-1">
          {enlaces.map((e) => (
            <NavLink
              key={e.to}
              to={e.to}
              end
              className={({ isActive }) =>
                cn(
                  'rounded-full px-4 py-2 text-sm font-semibold transition',
                  isActive ? 'bg-musgo text-hueso' : 'text-niebla hover:text-hueso',
                )
              }
            >
              {e.label}
            </NavLink>
          ))}
          {sesion && (
            <button type="button" onClick={cerrar} className="cursor-pointer rounded-full px-4 py-2 text-sm font-semibold text-niebla hover:text-hueso">
              Salir
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}
