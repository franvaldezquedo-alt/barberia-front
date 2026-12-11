import { Navigate, Outlet } from 'react-router-dom'
import { esPersonal, useAuth } from './AuthContext'

export function RutaCliente() {
  const { sesion } = useAuth()
  return esPersonal(sesion) ? <Navigate to="/panel" replace /> : <Outlet />
}
