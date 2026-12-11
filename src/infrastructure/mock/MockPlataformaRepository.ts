import type { BarberiaAdmin, RegistroBarberia } from '@/domain/models'
import type { PlataformaRepository, SesionStore } from '@/domain/ports'
import { aSlug, soloDigitos } from '@/domain/rules/validacion'
import { baseDatos, ofuscar } from './baseDatos'
import { CONFIG_PAGO } from './data'
import { existeUsuario } from './MockAuthRepository'

/** Alta de barberías simulada. La API real debe exigir el rol SUPERADMIN en /admin/**. */
export class MockPlataformaRepository implements PlataformaRepository {
  constructor(private readonly sesion: SesionStore) {}

  async listarBarberias(): Promise<BarberiaAdmin[]> {
    this.exigirSuperAdmin()
    const duenos = baseDatos.usuarios().filter((u) => u.rol === 'ADMIN')
    return baseDatos.barberias().map(({ slug, nombre, pago }) => ({
      slug,
      nombre,
      dueno: pago.yapeTitular,
      celular: pago.yapeNumero,
      usuario: duenos.find((u) => u.barberiaSlug === slug)?.usuario ?? '—',
    }))
  }

  async registrarBarberia(datos: RegistroBarberia): Promise<BarberiaAdmin> {
    this.exigirSuperAdmin()
    const slug = aSlug(datos.nombreBarberia)
    const usuario = datos.usuario.trim()
    if (existeUsuario(usuario)) throw new Error('Ese usuario ya existe. Elige otro.')
    if (baseDatos.barberias().some((b) => b.slug === slug))
      throw new Error('Ya hay una barbería con ese nombre. Agrega el distrito, por ejemplo.')

    const celular = soloDigitos(datos.celular)
    const nombre = datos.nombreBarberia.trim()
    const dueno = datos.nombreDueno.trim()
    baseDatos.agregarBarberia({
      slug,
      nombre,
      barberos: datos.barberos.map((n, i) => ({ id: `${slug}-${i}`, nombre: n, especialidad: 'Barbero' })),
      pago: { ...CONFIG_PAGO, yapeNumero: celular, yapeTitular: dueno, whatsapp: `51${celular}` },
    })
    baseDatos.agregarUsuario({ usuario, claveOfuscada: ofuscar(datos.clave), nombre: dueno, rol: 'ADMIN', barberiaSlug: slug })
    return { slug, nombre, dueno, celular, usuario }
  }

  private exigirSuperAdmin() {
    if (this.sesion.obtener()?.rol !== 'SUPERADMIN') throw new Error('No tienes permiso para esta acción.')
  }
}
