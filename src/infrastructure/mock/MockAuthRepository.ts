import type { RegistroBarberia, RegistroCliente, Sesion } from '@/domain/models'
import type { AuthRepository } from '@/domain/ports'
import { aSlug, soloDigitos } from '@/domain/rules/validacion'
import { baseDatos, ofuscar, type Usuario } from './baseDatos'
import { CONFIG_PAGO } from './data'

const aSesion = (u: Usuario): Sesion => ({
  nombre: u.nombre,
  rol: u.rol,
  token: `demo-${u.usuario}`,
  barberiaSlug: u.barberiaSlug,
  celular: u.rol === 'CLIENTE' ? u.usuario : undefined,
})

const existe = (usuario: string) =>
  baseDatos.usuarios().some((u) => u.usuario.toLowerCase() === usuario.toLowerCase())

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
    if (existe(celular)) throw new Error('Ese celular ya tiene una cuenta. Inicia sesión.')
    const usuario: Usuario = {
      usuario: celular,
      claveOfuscada: ofuscar(datos.clave),
      nombre: datos.nombre.trim(),
      rol: 'CLIENTE',
    }
    baseDatos.agregarUsuario(usuario)
    return aSesion(usuario)
  }

  async registrarBarberia(datos: RegistroBarberia) {
    const slug = aSlug(datos.nombreBarberia)
    if (existe(datos.usuario)) throw new Error('Ese usuario ya existe. Elige otro.')
    if (baseDatos.barberias().some((b) => b.slug === slug))
      throw new Error('Ya hay una barbería con ese nombre. Agrega el distrito, por ejemplo.')

    const celular = soloDigitos(datos.celular)
    baseDatos.agregarBarberia({
      slug,
      nombre: datos.nombreBarberia.trim(),
      barberos: datos.barberos.map((nombre, i) => ({ id: `${slug}-${i}`, nombre, especialidad: 'Barbero' })),
      pago: {
        ...CONFIG_PAGO,
        yapeNumero: celular,
        yapeTitular: datos.nombreDueno.trim(),
        whatsapp: `51${celular}`,
      },
    })
    const usuario: Usuario = {
      usuario: datos.usuario.trim(),
      claveOfuscada: ofuscar(datos.clave),
      nombre: datos.nombreDueno.trim(),
      rol: 'ADMIN',
      barberiaSlug: slug,
    }
    baseDatos.agregarUsuario(usuario)
    return aSesion(usuario)
  }
}
