import { describe, expect, it } from 'vitest'
import type { Cita, EstadoCita } from '../models'
import { agruparClientes, cobrado, previsto, serviciosMasPedidos, sumar } from './negocio'

const cita = (estado: EstadoCita, otros: Partial<Cita> = {}): Cita => ({
  codigo: 'X', barberia: { slug: 'b', nombre: 'B' }, barbero: { id: '1', nombre: 'Luis', especialidad: '' },
  servicio: { id: 's', nombre: 'Corte', descripcion: '', precio: 25, duracionMin: 30 },
  fecha: '2026-01-05', hora: '10:00', cliente: 'Ana', celular: '987654321', estado, adelanto: 10, expiraEn: '', ...otros,
})

describe('negocio', () => {
  it('cobra el precio si vino y solo el adelanto si faltó', () => {
    const citas = [cita('ATENDIDA'), cita('NO_ASISTIO'), cita('CONFIRMADA'), cita('EN_REVISION')]
    expect(sumar(citas, cobrado)).toBe(35)
    expect(sumar(citas, previsto)).toBe(60)
  })

  it('agrupa las citas de un mismo celular', () => {
    const [ana, ...resto] = agruparClientes([
      cita('ATENDIDA'), cita('ATENDIDA', { cliente: 'Ana P.', fecha: '2026-02-01' }), cita('NO_ASISTIO'), cita('CONFIRMADA'),
    ])
    expect(resto).toEqual([])
    expect(ana).toMatchObject({ visitas: 2, faltas: 1, gastado: 60, ultima: '2026-02-01' })
  })

  it('ordena los servicios más pedidos', () => {
    const barba = { ...cita('ATENDIDA').servicio, nombre: 'Barba' }
    expect(serviciosMasPedidos([cita('ATENDIDA', { servicio: barba }), cita('ATENDIDA'), cita('ATENDIDA')])[0])
      .toEqual({ nombre: 'Corte', total: 2 })
  })
})
