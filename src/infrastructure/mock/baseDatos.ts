// "Tablas" de la demo, guardadas en el navegador. No es un almacenamiento seguro.
import type { Barberia, Barbero, Cita, ConfigPago, Servicio } from '@/domain/models'
import { seCruzan } from '@/domain/rules/horario'
import { estadoVigente, ocupaHorario } from '@/domain/rules/pago'
import { aIso } from '@/shared/lib/format'
import { jsonStorage } from '../storage/jsonStorage'
import { BARBEROS, CONFIG_PAGO, SERVICIOS } from './data'
import { crearEjemplos } from './ejemplos'

export interface BarberiaRegistrada extends Barberia {
  barberos: Barbero[]
  pago: ConfigPago
  servicios?: Servicio[] // si falta, se usan los de ejemplo
}

type Cambios = Partial<Pick<BarberiaRegistrada, 'barberos' | 'pago' | 'servicios'>>

export interface Usuario {
  usuario: string // celular en el caso de clientes
  claveOfuscada: string
  nombre: string
  rol: 'SUPERADMIN' | 'ADMIN' | 'CLIENTE'
  barberiaSlug?: string
}

export type CitaGuardada = Cita & { cuenta?: string }

const DEMO: BarberiaRegistrada = {
  slug: 'la-esquina',
  nombre: 'Barbería Ottmar',
  barberos: BARBEROS,
  pago: CONFIG_PAGO,
}

/** Evita guardar la clave en texto plano. NO es cifrado: el real va en el backend (BCrypt). */
export const ofuscar = (texto: string) =>
  [...texto].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16)

const DEMO_ADMIN: Usuario = {
  usuario: 'barberia',
  claveOfuscada: ofuscar('barberia1234'),
  nombre: 'Ottmar',
  rol: 'ADMIN',
  barberiaSlug: DEMO.slug,
}

/** Dueño de la plataforma: el único que registra barberías. */
const DEMO_SUPERADMIN: Usuario = {
  usuario: 'admin',
  claveOfuscada: ofuscar('admin1234'),
  nombre: 'Administrador',
  rol: 'SUPERADMIN',
}

const FIJOS = [DEMO_SUPERADMIN, DEMO_ADMIN]

/** Una vez al día regenera las citas de ejemplo, para que la demo siempre tenga historial reciente. */
function renovarEjemplos() {
  const hoy = aIso(new Date())
  if (jsonStorage.leer('demo.ejemplos', '') === hoy) return
  const reales = jsonStorage.leer<CitaGuardada[]>('demo.citas', []).filter((c) => !c.codigo.startsWith('DEMO'))
  const libres = crearEjemplos(DEMO).filter(
    (e) =>
      !reales.some(
        (r) =>
          r.barberia.slug === DEMO.slug &&
          r.fecha === e.fecha &&
          r.barbero.id === e.barbero.id &&
          ocupaHorario(estadoVigente(r)) &&
          seCruzan(
            { inicio: r.hora, duracionMin: r.servicio.duracionMin },
            { inicio: e.hora, duracionMin: e.servicio.duracionMin },
          ),
      ),
  )
  jsonStorage.escribir('demo.citas', [...reales, ...libres])
  jsonStorage.escribir('demo.ejemplos', hoy)
}

export const baseDatos = {
  barberias: () => {
    const cambios = jsonStorage.leer<Record<string, Cambios>>('demo.cambios', {})
    return [DEMO, ...jsonStorage.leer<BarberiaRegistrada[]>('demo.barberias', [])].map((b) => ({
      ...b,
      ...cambios[b.slug],
      servicios: cambios[b.slug]?.servicios ?? b.servicios ?? SERVICIOS,
    }))
  },
  cambiarBarberia(slug: string, nuevos: Cambios) {
    const cambios = jsonStorage.leer<Record<string, Cambios>>('demo.cambios', {})
    jsonStorage.escribir('demo.cambios', { ...cambios, [slug]: { ...cambios[slug], ...nuevos } })
  },
  agregarBarberia(b: BarberiaRegistrada) {
    jsonStorage.escribir('demo.barberias', [...this.barberias().slice(1), b])
  },
  usuarios: () => [...FIJOS, ...jsonStorage.leer<Usuario[]>('demo.usuarios', [])],
  agregarUsuario(u: Usuario) {
    jsonStorage.escribir('demo.usuarios', [...jsonStorage.leer<Usuario[]>('demo.usuarios', []), u])
  },
  citas(): CitaGuardada[] {
    renovarEjemplos()
    return jsonStorage.leer<CitaGuardada[]>('demo.citas', []).map((c) => ({ ...c, estado: estadoVigente(c) }))
  },
  guardarCitas: (citas: CitaGuardada[]) => jsonStorage.escribir('demo.citas', citas),
}
