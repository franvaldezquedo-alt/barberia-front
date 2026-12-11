import { createContext, useContext, useState, type ReactNode } from 'react'
import { useServices } from '@/app/ServicesContext'
import type { RegistroBarberia, RegistroCliente, Sesion } from '@/domain/models'

interface AuthValue {
  sesion: Sesion | null
  iniciar: (usuario: string, clave: string) => Promise<void>
  registrarCliente: (datos: RegistroCliente) => Promise<void>
  registrarBarberia: (datos: RegistroBarberia) => Promise<void>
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
  const registrarBarberia = async (d: RegistroBarberia) => abrir(await auth.registrarBarberia(d))

  function cerrar() {
    store.borrar()
    setSesion(null)
  }

  return <AuthContext value={{ sesion, iniciar, registrarCliente, registrarBarberia, cerrar }}>{children}</AuthContext>
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('Falta <AuthProvider>')
  return value
}

export const esPersonal = (s: Sesion | null) => s?.rol === 'ADMIN' || s?.rol === 'BARBERO'
