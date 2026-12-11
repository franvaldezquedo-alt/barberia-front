import { describe, expect, it } from 'vitest'
import { aSlug, validarRegistroBarberia } from './validacion'

describe('registro de barbería', () => {
  it('arma un enlace sin tildes ni espacios', () => {
    expect(aSlug('  Barbería El Peñón #1 ')).toBe('barberia-el-penon-1')
  })

  it('exige barberos y una contraseña larga', () => {
    const errores = validarRegistroBarberia({
      nombreBarberia: 'Nueva', nombreDueno: 'Ana', celular: '987654321',
      usuario: 'ana1', clave: '123', barberos: [],
    })
    expect(Object.keys(errores).sort()).toEqual(['barberos', 'clave'])
  })
})
