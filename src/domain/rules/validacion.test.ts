import { describe, expect, it } from 'vitest'
import { aSlug, validarCliente, validarRegistroBarberia, validarRegistroCliente } from './validacion'

describe('validación', () => {
  it('normaliza un nombre sin tildes ni espacios', () => {
    expect(aSlug('  Barbería El Peñón #1 ')).toBe('barberia-el-penon-1')
  })

  it('acepta los datos del cliente y rechaza un celular corto', () => {
    expect(validarCliente({ cliente: 'Ana', celular: '987 654 321' })).toEqual({})
    expect(validarCliente({ cliente: 'Ana', celular: '123' }).celular).toBeDefined()
  })

  it('la barbería exige un correo válido y una contraseña larga', () => {
    const errores = validarRegistroBarberia({
      nombreBarberia: 'Nueva', nombreDueno: 'Ana', celular: '987654321', correo: 'ana1', claveTemporal: '123',
    })
    expect(Object.keys(errores).sort()).toEqual(['claveTemporal', 'correo'])
  })

  it('la cuenta de cliente exige un correo válido y una contraseña larga', () => {
    const errores = validarRegistroCliente({ nombre: 'Ana', celular: '987654321', correo: 'ana1', clave: '123' })
    expect(Object.keys(errores).sort()).toEqual(['clave', 'correo'])
  })
})
