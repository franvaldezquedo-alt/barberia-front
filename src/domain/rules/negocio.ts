import type { Cita } from '../models'

/** Dinero que una cita ya dejó. Si el cliente faltó, queda el adelanto. */
export const cobrado = (c: Cita): number =>
  c.estado === 'ATENDIDA' ? c.servicio.precio : c.estado === 'NO_ASISTIO' ? c.adelanto : 0

/** Lo ya cobrado más lo que falta cobrar de las citas confirmadas. */
export const previsto = (c: Cita): number => (c.estado === 'CONFIRMADA' ? c.servicio.precio : cobrado(c))

export const sumar = (citas: Cita[], valor: (c: Cita) => number) => citas.reduce((t, c) => t + valor(c), 0)

export interface Cliente {
  clave: string
  nombre: string
  celular: string
  visitas: number
  faltas: number
  gastado: number
  ultima: string | null // fecha de la última visita
}

/** Arma la lista de clientes a partir de las citas. Los identifica por celular o, si falta, por nombre. */
export function agruparClientes(citas: Cita[]): Cliente[] {
  const clientes = new Map<string, Cliente>()
  for (const c of citas) {
    const clave = c.celular || c.cliente.trim().toLowerCase()
    const cliente = clientes.get(clave) ?? {
      clave, nombre: c.cliente, celular: c.celular, visitas: 0, faltas: 0, gastado: 0, ultima: null,
    }
    if (c.estado === 'ATENDIDA') {
      cliente.visitas++
      if (!cliente.ultima || c.fecha > cliente.ultima) cliente.ultima = c.fecha
    }
    if (c.estado === 'NO_ASISTIO') cliente.faltas++
    cliente.gastado += cobrado(c)
    clientes.set(clave, cliente)
  }
  return [...clientes.values()].sort((a, b) => b.visitas - a.visitas || a.nombre.localeCompare(b.nombre))
}

export function serviciosMasPedidos(citas: Cita[], maximo = 4) {
  const conteo = new Map<string, number>()
  for (const c of citas) conteo.set(c.servicio.nombre, (conteo.get(c.servicio.nombre) ?? 0) + 1)
  return [...conteo].map(([nombre, total]) => ({ nombre, total })).sort((a, b) => b.total - a.total).slice(0, maximo)
}
