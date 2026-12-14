import { Navigate, Outlet, useOutletContext } from 'react-router-dom'
import type { Sesion } from '@/domain/models'
import { useAuth } from './AuthContext'
import { inicioDe } from './navegacion'

/** Muestra las rutas hijas solo si la sesión cumple la condición. Solo oculta pantallas: la API valida el rol. */
export function RutaPorRol({ permite }: { permite: (s: Sesion | null) => boolean }) {
  const { sesion } = useAuth()
  const contexto = useOutletContext()
  if (permite(sesion)) return <Outlet context={contexto} />
  return <Navigate to={sesion ? inicioDe(sesion) : '/ingresar'} replace />
}
