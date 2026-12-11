import { describe, expect, it } from 'vitest'
import { calcularAdelanto, estadoVigente, ocupaHorario } from './pago'

const expiraEn = '2026-01-01T10:00:00Z'

describe('pago del adelanto', () => {
  it('calcula el porcentaje redondeado', () => {
    expect(calcularAdelanto(25, 40)).toBe(10)
    expect(calcularAdelanto(18, 40)).toBe(7)
  })

  it('libera el horario si no se pagó a tiempo', () => {
    const estado = estadoVigente({ estado: 'PENDIENTE_PAGO', expiraEn }, Date.parse(expiraEn) + 1)
    expect(estado).toBe('EXPIRADA')
    expect(ocupaHorario(estado)).toBe(false)
  })

  it('no expira una cita en revisión', () => {
    expect(estadoVigente({ estado: 'EN_REVISION', expiraEn }, Date.parse(expiraEn) + 1)).toBe('EN_REVISION')
  })
})
