import { CalendarDays, ChevronRight, House, LogOut, Menu, MessageCircle, Plus, Store, Users, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { esDueno } from '@/domain/rules/roles'
import { useAuth } from '@/features/auth/AuthContext'
import { Aviso } from '@/layout/NavInferior'
import { cn } from '@/shared/lib/cn'
import { enlaceCompartir, enlaceReservas } from '@/shared/lib/whatsapp'
import { Modal } from '@/shared/ui/Modal'

const BOTON = 'relative flex min-h-16 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-xs font-bold'
const color = (activo: boolean) => (activo ? 'text-marca' : 'text-suave')
const FILA = 'flex min-h-14 w-full cursor-pointer items-center gap-4 text-left font-bold'

/** Menú del panel en celular: lo de todos los días a un toque, el resto en "Más". */
export function PanelNav({ porRevisar, slug }: { porRevisar?: number; slug?: string | null }) {
  const { sesion, cerrar } = useAuth()
  const { pathname } = useLocation()
  const [abierto, setAbierto] = useState(false)
  const ocultar = () => setAbierto(false)

  const principal = (to: string, label: string, Icono: typeof House, aviso?: number) => (
    <NavLink to={to} className={({ isActive }) => cn(BOTON, color(isActive))}>
      <Icono className="size-6" aria-hidden />
      {label}
      <span className="absolute top-1.5 left-1/2 ml-1.5"><Aviso n={aviso} /></span>
    </NavLink>
  )

  return (
    <>
      <nav aria-label="Menú del panel" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-borde bg-tarjeta pb-[env(safe-area-inset-bottom)] md:hidden">
        {principal('/panel', 'Inicio', House)}
        {principal('/agenda', 'Agenda', CalendarDays)}
        <div className="flex flex-1 justify-center">
          <Link to="/agenda?nueva=1" aria-label="Nueva cita" className="-mt-4 grid size-15 place-items-center rounded-full border-4 border-tarjeta bg-marca text-white active:bg-marca-oscura">
            <Plus className="size-7" aria-hidden />
          </Link>
        </div>
        {principal('/pagos', 'Pagos', Wallet, porRevisar)}
        <button type="button" aria-haspopup="dialog" onClick={() => setAbierto(true)} className={cn(BOTON, color(['/clientes', '/mi-barberia'].includes(pathname)))}>
          <Menu className="size-6" aria-hidden />
          Más
        </button>
      </nav>

      {abierto && (
        <Modal titulo="Más opciones" cerrarFuera onCerrar={ocultar}>
          <ul className="divide-y divide-borde">
            <li><OpcionLink to="/clientes" icono={Users} onClick={ocultar}>Clientes</OpcionLink></li>
            {esDueno(sesion) && (
              <li><OpcionLink to="/mi-barberia" icono={Store} onClick={ocultar}>Mi local: servicios, barberos y cobros</OpcionLink></li>
            )}
            {slug && (
              <li>
                <a href={enlaceCompartir(`Reserva tu cita aquí: ${enlaceReservas(slug)}`)} target="_blank" rel="noreferrer" onClick={ocultar} className={FILA}>
                  <MessageCircle className="size-6 text-marca" aria-hidden />
                  Enviar mi enlace de reservas
                </a>
              </li>
            )}
            <li>
              <button type="button" onClick={cerrar} className={cn(FILA, 'text-peligro')}>
                <LogOut className="size-6" aria-hidden />
                Salir de mi cuenta
              </button>
            </li>
          </ul>
        </Modal>
      )}
    </>
  )
}

function OpcionLink({ to, icono: Icono, onClick, children }: { to: string; icono: typeof House; onClick: () => void; children: string }) {
  return (
    <Link to={to} onClick={onClick} className={FILA}>
      <Icono className="size-6 shrink-0 text-marca" aria-hidden />
      <span className="flex-1">{children}</span>
      <ChevronRight className="size-5 text-suave" aria-hidden />
    </Link>
  )
}
