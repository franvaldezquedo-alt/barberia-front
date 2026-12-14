import { describe, expect, it } from 'vitest'
import { calcularAdelanto } from './pago'

describe('pago del adelanto', () => {
  it('calcula el porcentaje redondeado', () => {
    expect(calcularAdelanto(25, 40)).toBe(10)
    expect(calcularAdelanto(18, 40)).toBe(7)
  })
})
