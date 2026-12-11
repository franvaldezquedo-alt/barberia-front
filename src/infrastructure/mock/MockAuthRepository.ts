import type { RegistroCliente, Sesion } from '@/domain/models'
import type { AuthRepository } from '@/domain/ports'
import { soloDigitos } from '@/domain/rules/validacion'
import { baseDatos, ofuscar, type Usuario } from './baseDatos'

const aSesion = (u: Usuario): Sesion => ({
  nombre: u.nombre,
  rol: u.rol,
  token: `demo-${u.usuario}`,
  barberiaSlug: u.barberiaSlug,
  celular: u.rol === 'CLIENTE' ? u.usuario : undefined,
})

export const existeUsuario = (usuario: string) =>
  baseDatos.usuarios().some((u) => u.usuario.toLowerCase() === usuario.trim().toLowerCase())

export class MockAuthRepository implements AuthRepository {
  async iniciarSesion(usuario: string, clave: string) {
    const buscado = soloDigitos(usuario).toLowerCase()
    const encontrado = baseDatos
      .usuarios()
      .find((u) => u.usuario.toLowerCase() === buscado && u.claveOfuscada === ofuscar(clave))
    if (!encontrado) throw new Error('Usuario o contraseña incorrectos.')
    return aSesion(encontrado)
  }

  async registrarCliente(datos: RegistroCliente) {
    const celular = soloDigitos(datos.celular)
    if (existeUsuario(celular)) throw new Error('Ese celular ya tiene una cuenta. Inicia sesión.')
    const usuario: Usuario = {
      usuario: celular,
      claveOfuscada: ofuscar(datos.clave),
      nombre: datos.nombre.trim(),
      rol: 'CLIENTE',
    }
    baseDatos.agregarUsuario(usuario)
    // Las citas que ya hizo con ese celular pasan a su historial.
    baseDatos.guardarCitas(baseDatos.citas().map((c) => (!c.cuenta && c.celular === celular ? { ...c, cuenta: celular } : c)))
    return aSesion(usuario)
  }
}
