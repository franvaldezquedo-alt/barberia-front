import { CalendarDays, House, LogOut, Store, Users, Wallet } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useOutletContext } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import type { Cita, MiBarberia } from '@/domain/models'
import { esDueno } from '@/domain/rules/roles'
import { useAuth } from '@/features/auth/AuthContext'
import { Logo } from '@/layout/Logo'
import { Aviso, type EnlaceNav } from '@/layout/NavInferior'
import { useAlVolver } from '@/shared/hooks/useAlVolver'
import { useAsync } from '@/shared/hooks/useAsync'
import { cn } from '@/shared/lib/cn'
import { PanelNav } from './PanelNav'

interface Mensaje {
  texto: string
  deshacer?: () => Promise<void>
}

interface Carga<T> {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
}

/** Lo que comparten el menú y las pantallas del panel. */
export interface PanelContexto {
  barberia: Carga<MiBarberia>
  pagos: Carga<Cita[]>
  /** Muestra un mensaje breve al pie, con opción de deshacer. */
  avisar: (mensaje: Mensaje) => void
}

export const usePanel = () => useOutletContext<PanelContexto>()

export function PanelLayout() {
  const { agenda, gestion } = useServices()
  const { sesion, cerrar } = useAuth()
  const cargar = useCallback(() => agenda.listarPorValidar(), [agenda])
  const pagos = useAsync(cargar)
  useAlVolver(pagos.reload)
  const barberia = useAsync(useCallback(() => gestion.obtenerBarberia(), [gestion]))
  const porRevisar = pagos.data?.filter((c) => c.estado === 'EN_REVISION').length

  const [mensaje, setMensaje] = useState<Mensaje | null>(null)
  useEffect(() => {
    if (!mensaje) return
    const id = setTimeout(() => setMensaje(null), 7000)
    return () => clearTimeout(id)
  }, [mensaje])

  async function deshacer() {
    try {
      await mensaje?.deshacer?.()
      setMensaje(null)
    } catch {
      setMensaje({ texto: 'No se pudo deshacer.' })
    }
  }

  const enlaces: EnlaceNav[] = [
    { to: '/panel', label: 'Inicio', icono: House },
    { to: '/agenda', label: 'Agenda', icono: CalendarDays },
    { to: '/pagos', label: 'Pagos', icono: Wallet, aviso: porRevisar },
    { to: '/clientes', label: 'Clientes', icono: Users },
    ...(esDueno(sesion) ? [{ to: '/mi-barberia', label: 'Mi local', icono: Store }] : []),
  ]

  return (
    <div className="min-h-dvh pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="poste h-1.5" aria-hidden />
      <div className="mx-auto flex max-w-7xl">
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-8 border-r border-borde bg-tarjeta p-5 md:flex">
          <Logo to="/panel" />
          <nav aria-label="Menú del panel" className="flex flex-1 flex-col gap-1">
            {enlaces.map(({ to, label, icono: Icono, aviso }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-bold transition-colors',
                    isActive ? 'bg-marca-suave text-marca-oscura' : 'text-suave hover:text-tinta',
                  )
                }
              >
                <Icono className="size-5" aria-hidden />
                <span className="flex-1">{label}</span>
                <Aviso n={aviso} />
              </NavLink>
            ))}
          </nav>
          <button type="button" onClick={cerrar} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-4 text-sm font-bold text-suave hover:text-tinta">
            <LogOut className="size-5" aria-hidden /> Salir
          </button>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-8 sm:py-8">
          <Outlet context={{ barberia, pagos, avisar: setMensaje } satisfies PanelContexto} />
        </main>
      </div>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-30 flex justify-center md:bottom-6">
        {mensaje && (
          <div className="pointer-events-auto flex min-h-12 w-full max-w-md items-center justify-between gap-3 rounded-xl bg-tinta pr-2 pl-4 text-sm font-bold text-white">
            {mensaje.texto}
            {mensaje.deshacer && (
              <button type="button" onClick={deshacer} className="min-h-11 cursor-pointer rounded-lg px-3 text-[#8fdcb8]">Deshacer</button>
            )}
          </div>
        )}
      </div>

      <PanelNav porRevisar={porRevisar} slug={barberia.data?.slug} />
    </div>
  )
}
