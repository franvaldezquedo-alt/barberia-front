import { Navigate, Outlet } from 'react-router-dom'
import { esPersonal, useAuth } from './AuthContext'

// Solo oculta la pantalla. La seguridad real la impone la API en cada endpoint.
export function RutaPersonal() {
  const { sesion } = useAuth()
  return esPersonal(sesion) ? <Outlet /> : <Navigate to="/ingresar" replace />
}
