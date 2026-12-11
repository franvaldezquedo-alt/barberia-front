import { Navigate, Outlet } from 'react-router-dom'
import { esPersonal, esSuperAdmin, inicioDe, useAuth } from './AuthContext'

/** Pantallas públicas y de clientes. El personal y la plataforma tienen las suyas. */
export function RutaCliente() {
  const { sesion } = useAuth()
  return esPersonal(sesion) || esSuperAdmin(sesion) ? <Navigate to={inicioDe(sesion)} replace /> : <Outlet />
}
