import { createContext, useCallback, useContext, useSyncExternalStore, type ReactNode } from 'react'
import { useServices } from '@/app/ServicesContext'
import type { RegistroCliente, Sesion } from '@/domain/models'

interface AuthValue {
  sesion: Sesion | null
  iniciar: (correo: string, clave: string) => Promise<void>
  registrarCliente: (datos: RegistroCliente) => Promise<void>
  cerrar: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, sesion: store } = useServices()
  // El store es la única fuente: si la API rechaza el token y se borra la sesión, la pantalla se entera.
  const sesion = useSyncExternalStore(
    useCallback((alCambiar: () => void) => store.suscribir(alCambiar), [store]),
    () => store.obtener(),
  )

  const iniciar = async (correo: string, clave: string) => store.guardar(await auth.iniciarSesion(correo, clave))
  const registrarCliente = async (datos: RegistroCliente) => store.guardar(await auth.registrarCliente(datos))
  const cerrar = () => store.borrar()

  return <AuthContext value={{ sesion, iniciar, registrarCliente, cerrar }}>{children}</AuthContext>
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('Falta <AuthProvider>')
  return value
}
