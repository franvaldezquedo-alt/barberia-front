import { CalendarCheck, CalendarPlus, CirclePlus, Store, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { esAdminPlataforma, esPersonal } from '@/domain/rules/roles'
import { useAuth } from '@/features/auth/AuthContext'
import { inicioDe } from '@/features/auth/navegacion'
import { cn } from '@/shared/lib/cn'
import { Logo } from './Logo'
import { NavInferior, type EnlaceNav } from './NavInferior'

export function Header() {
  const { sesion, cerrar } = useAuth()
  const enlaces: EnlaceNav[] = esAdminPlataforma(sesion)
    ? [
        { to: '/admin', label: 'Barberías', icono: Store },
        { to: '/admin/nueva-barberia', label: 'Añadir barbería', icono: CirclePlus },
      ]
    : esPersonal(sesion)
    ? [{ to: '/panel', label: 'Volver al panel', icono: CalendarCheck }]
    : [
        { to: '/', label: 'Reservar', icono: CalendarPlus },
        { to: '/mis-citas', label: 'Mis citas', icono: CalendarCheck },
        ...(!sesion ? [{ to: '/ingresar', label: 'Ingresar', icono: UserRound }] : []),
      ]

  return (
    <>
      <header className="border-b border-borde bg-tarjeta">
        <div className="poste h-1.5" aria-hidden />
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2 sm:px-6 sm:py-3">
          <Logo to={inicioDe(sesion)} />
          <div className="flex items-center gap-1">
            <nav aria-label="Menú principal" className="hidden gap-1 md:flex">
              {enlaces.map((e) => (
                <NavLink
                  key={e.to}
                  to={e.to}
                  end
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-11 items-center rounded-xl px-4 text-sm font-bold transition-colors',
                      isActive ? 'bg-marca-suave text-marca-oscura' : 'text-suave hover:text-tinta',
                    )
                  }
                >
                  {e.label}
                </NavLink>
              ))}
            </nav>
            {sesion && (
              <button type="button" onClick={cerrar} className="min-h-11 cursor-pointer rounded-xl px-4 text-sm font-bold text-suave hover:text-tinta">
                Salir
              </button>
            )}
          </div>
        </div>
      </header>
      <NavInferior enlaces={enlaces} />
    </>
  )
}
