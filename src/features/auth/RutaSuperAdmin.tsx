import { Navigate, Outlet } from 'react-router-dom'
import { esSuperAdmin, inicioDe, useAuth } from './AuthContext'

// Solo oculta la pantalla. La API debe exigir el rol SUPERADMIN en /admin/**.
export function RutaSuperAdmin() {
  const { sesion } = useAuth()
  if (esSuperAdmin(sesion)) return <Outlet />
  return <Navigate to={sesion ? inicioDe(sesion) : '/ingresar'} replace />
}
