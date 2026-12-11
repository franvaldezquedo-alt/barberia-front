// "Tablas" de la demo, guardadas en el navegador. No es un almacenamiento seguro.
import type { Barberia, Barbero, Cita, ConfigPago } from '@/domain/models'
import { estadoVigente } from '@/domain/rules/pago'
import { jsonStorage } from '../storage/jsonStorage'
import { BARBEROS, CONFIG_PAGO } from './data'

export interface BarberiaRegistrada extends Barberia {
  barberos: Barbero[]
  pago: ConfigPago
}

export interface Usuario {
  usuario: string // celular en el caso de clientes
  claveOfuscada: string
  nombre: string
  rol: 'ADMIN' | 'CLIENTE'
  barberiaSlug?: string
}

export type CitaGuardada = Cita & { cuenta?: string }

const DEMO: BarberiaRegistrada = {
  slug: 'la-esquina',
  nombre: 'Barbería La Esquina',
  barberos: BARBEROS,
  pago: CONFIG_PAGO,
}

/** Evita guardar la clave en texto plano. NO es cifrado: el real va en el backend (BCrypt). */
export const ofuscar = (texto: string) =>
  [...texto].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16)

const DEMO_ADMIN: Usuario = {
  usuario: 'admin',
  claveOfuscada: ofuscar('demo1234'),
  nombre: 'Administrador',
  rol: 'ADMIN',
  barberiaSlug: DEMO.slug,
}

export const baseDatos = {
  barberias: () => [DEMO, ...jsonStorage.leer<BarberiaRegistrada[]>('demo.barberias', [])],
  agregarBarberia(b: BarberiaRegistrada) {
    jsonStorage.escribir('demo.barberias', [...this.barberias().slice(1), b])
  },
  usuarios: () => [DEMO_ADMIN, ...jsonStorage.leer<Usuario[]>('demo.usuarios', [])],
  agregarUsuario(u: Usuario) {
    jsonStorage.escribir('demo.usuarios', [...this.usuarios().slice(1), u])
  },
  citas: (): CitaGuardada[] =>
    jsonStorage.leer<CitaGuardada[]>('demo.citas', []).map((c) => ({ ...c, estado: estadoVigente(c) })),
  guardarCitas: (citas: CitaGuardada[]) => jsonStorage.escribir('demo.citas', citas),
}
