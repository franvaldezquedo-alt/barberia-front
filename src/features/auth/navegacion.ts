import type { Sesion } from '@/domain/models'
import { esAdminPlataforma, esPersonal } from '@/domain/rules/roles'

/** Pantalla de inicio según el rol. */
export function inicioDe(s: Sesion | null) {
  if (esAdminPlataforma(s)) return '/admin'
  if (esPersonal(s)) return '/panel'
  return '/'
}

/** A dónde ir después de ingresar o crear la cuenta. */
export const destinoTrasIngresar = (s: Sesion, volver: string | null) =>
  s.rol === 'CLIENTE' ? (volver ?? '/mis-citas') : inicioDe(s)

/** Solo acepta rutas internas, para no redirigir a otro sitio. */
export const rutaSegura = (volver: string | null) => (volver?.startsWith('/') && !volver.startsWith('//') ? volver : null)
