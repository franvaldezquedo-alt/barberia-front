import { describe, expect, it } from 'vitest'
import type { Sesion } from '@/domain/models'
import type { SesionStore } from '@/domain/ports'
import { MockAuthRepository } from './MockAuthRepository'
import { MockPlataformaRepository } from './MockPlataformaRepository'

const conSesion = (rol: Sesion['rol'] | null): SesionStore => ({
  obtener: () => (rol ? { nombre: 'x', rol, token: 't' } : null),
  guardar: () => {},
  borrar: () => {},
})

const NUEVA = {
  nombreBarberia: 'Barbería Prueba', nombreDueno: 'Ana', celular: '987654321',
  usuario: 'ana.prueba', clave: 'clave1234', barberos: ['Luis'],
}

describe('cuentas de demo', () => {
  it('admin entra como administrador de la plataforma', async () => {
    expect((await new MockAuthRepository().iniciarSesion('admin', 'admin1234')).rol).toBe('SUPERADMIN')
  })

  it('barberia entra como dueño de la barbería de demo', async () => {
    expect(await new MockAuthRepository().iniciarSesion('barberia', 'barberia1234')).toMatchObject({ rol: 'ADMIN', barberiaSlug: 'la-esquina' })
  })
})

describe('alta de barberías', () => {
  it.each(['ADMIN', 'BARBERO', 'CLIENTE', null] as const)('la rechaza para %s', async (rol) => {
    await expect(new MockPlataformaRepository(conSesion(rol)).registrarBarberia(NUEVA)).rejects.toThrow('permiso')
  })

  it('la permite al superadmin y el dueño puede ingresar', async () => {
    const plataforma = new MockPlataformaRepository(conSesion('SUPERADMIN'))
    const creada = await plataforma.registrarBarberia(NUEVA)
    expect(creada).toMatchObject({ slug: 'barberia-prueba', usuario: 'ana.prueba' })
    expect((await plataforma.listarBarberias()).map((b) => b.slug)).toContain('barberia-prueba')

    const sesion = await new MockAuthRepository().iniciarSesion('ana.prueba', 'clave1234')
    expect(sesion).toMatchObject({ rol: 'ADMIN', barberiaSlug: 'barberia-prueba' })
  })

  it('el registro de clientes nunca da un rol de personal', async () => {
    const sesion = await new MockAuthRepository().registrarCliente({ nombre: 'Rosa', celular: '912345678', clave: 'clave1234' })
    expect(sesion.rol).toBe('CLIENTE')
  })
})
