import { describe, expect, it } from 'vitest'
import { horasLibres } from './horario'
import { validarCliente } from './validacion'

describe('horasLibres', () => {
  it('descarta horas que se cruzan con una cita', () => {
    const horas = horasLibres(45, [{ inicio: '10:00', duracionMin: 45 }])
    expect(horas).toContain('09:00')
    expect(horas).not.toContain('09:30')
    expect(horas).not.toContain('10:30')
    expect(horas).toContain('11:00')
  })

  it('no ofrece horas que terminen después del cierre', () => {
    expect(horasLibres(45, []).at(-1)).toBe('19:00')
  })
})

describe('validarCliente', () => {
  it('acepta datos correctos y rechaza un celular corto', () => {
    expect(validarCliente({ cliente: 'Ana', celular: '987 654 321' })).toEqual({})
    expect(validarCliente({ cliente: 'Ana', celular: '123' }).celular).toBeDefined()
  })
})
