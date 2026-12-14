import type { Sesion } from '../models'

// Solo deciden qué se muestra. Los permisos reales los impone la API en cada endpoint.
export const esDueno = (s: Sesion | null) => s?.rol === 'ADMIN_BARBERIA'
/** Personal de una barbería: dueño o barbero. */
export const esPersonal = (s: Sesion | null) => esDueno(s) || s?.rol === 'BARBERO'
export const esAdminPlataforma = (s: Sesion | null) => s?.rol === 'ADMIN_PLATAFORMA'
/** Visitantes sin cuenta y clientes. */
export const esPublico = (s: Sesion | null) => !esPersonal(s) && !esAdminPlataforma(s)
