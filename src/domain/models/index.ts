export interface Barberia {
  slug: string // parte del enlace: /b/<slug>
  nombre: string
}

export interface RegistroCliente {
  nombre: string
  celular: string
  clave: string
}

/** Barbería vista por el administrador de la plataforma. */
export interface BarberiaAdmin extends Barberia {
  dueno: string
  celular: string
  usuario: string // con el que ingresa el dueño
}

export interface RegistroBarberia {
  nombreBarberia: string
  nombreDueno: string
  celular: string // WhatsApp y Yape
  usuario: string
  clave: string
  barberos: string[]
}

export interface Servicio {
  id: string
  nombre: string
  descripcion: string
  precio: number
  duracionMin: number
}

export interface Barbero {
  id: string
  nombre: string
  especialidad: string
}

export interface Turno {
  hora: string // HH:mm
  barberoIds: string[] // barberos libres a esa hora
}

export interface NuevaCita {
  barberiaSlug: string
  servicioId: string
  barberoId: string | null // null = cualquiera
  fecha: string // YYYY-MM-DD
  hora: string
  cliente: string
  celular: string
}

export interface Cita {
  codigo: string
  barberia: Barberia
  servicio: Servicio
  barbero: Barbero
  fecha: string
  hora: string
  cliente: string
  celular: string
  estado: EstadoCita
  adelanto: number
  expiraEn: string // ISO; solo aplica mientras está PENDIENTE_PAGO
  operacion?: string // número de operación de Yape
}

export type EstadoCita =
  | 'PENDIENTE_PAGO' // separada, esperando el Yape
  | 'EN_REVISION' // el cliente avisó que pagó
  | 'CONFIRMADA' // la barbería verificó el pago
  | 'ATENDIDA' // el cliente vino
  | 'NO_ASISTIO' // el cliente faltó; el adelanto no se devuelve
  | 'ANULADA'
  | 'EXPIRADA'

/** Estados que el personal puede asignar a mano desde la agenda. */
export type EstadoManual = 'CONFIRMADA' | 'ATENDIDA' | 'NO_ASISTIO' | 'ANULADA'

export interface ConfigPago {
  yapeNumero: string
  yapeTitular: string
  whatsapp: string // con código de país, sin +
  porcentajeAdelanto: number
  minutosParaPagar: number
}

/**
 * SUPERADMIN: administra la plataforma y es el único que da de alta barberías.
 * ADMIN: dueño de una barbería. BARBERO: personal. CLIENTE: cuenta opcional para ver su historial.
 */
export type Rol = 'SUPERADMIN' | 'ADMIN' | 'BARBERO' | 'CLIENTE'

export interface Sesion {
  nombre: string
  rol: Rol
  token: string
  barberiaSlug?: string // personal
  celular?: string // cliente
}
