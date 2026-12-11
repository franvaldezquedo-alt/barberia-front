import { createContext, useContext, useState, type ReactNode } from 'react'
import { useServices } from '@/app/ServicesContext'
import type { RegistroCliente, Sesion } from '@/domain/models'

interface AuthValue {
  sesion: Sesion | null
  iniciar: (usuario: string, clave: string) => Promise<void>
  registrarCliente: (datos: RegistroCliente) => Promise<void>
  cerrar: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, sesion: store } = useServices()
  const [sesion, setSesion] = useState(() => store.obtener())

  function abrir(nueva: Sesion) {
    store.guardar(nueva)
    setSesion(nueva)
  }

  const iniciar = async (usuario: string, clave: string) => abrir(await auth.iniciarSesion(usuario, clave))
  const registrarCliente = async (d: RegistroCliente) => abrir(await auth.registrarCliente(d))

  function cerrar() {
    store.borrar()
    setSesion(null)
  }

  return <AuthContext value={{ sesion, iniciar, registrarCliente, cerrar }}>{children}</AuthContext>
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('Falta <AuthProvider>')
  return value
}

/** Personal de una barbería (dueño o barbero). */
export const esPersonal = (s: Sesion | null) => s?.rol === 'ADMIN' || s?.rol === 'BARBERO'
export const esSuperAdmin = (s: Sesion | null) => s?.rol === 'SUPERADMIN'

/** Pantalla de inicio según el rol. */
export function inicioDe(s: Sesion | null) {
  if (esSuperAdmin(s)) return '/admin'
  if (esPersonal(s)) return '/panel'
  return '/'
}

/** Solo acepta rutas internas, para no redirigir a otro sitio. */
export const rutaSegura = (volver: string | null) => (volver?.startsWith('/') && !volver.startsWith('//') ? volver : null)
