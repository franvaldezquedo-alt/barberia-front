import type { RegistroBarberia, RegistroCliente } from '@/domain/models'

export interface DatosCliente {
  cliente: string
  celular: string
}

export type ErroresCliente = Partial<Record<keyof DatosCliente, string>>

export function validarCliente({ cliente, celular }: DatosCliente): ErroresCliente {
  const errores: ErroresCliente = {}
  if (cliente.trim().length < 2) errores.cliente = 'Escribe tu nombre.'
  if (!/^9\d{8}$/.test(celular.replace(/\s/g, '')))
    errores.celular = 'Escribe 9 dígitos, empezando con 9.'
  return errores
}

export const soloDigitos = (celular: string) => celular.replace(/\s/g, '')

export const aSlug = (nombre: string) =>
  nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export type Errores = Partial<Record<string, string>>

export function validarServicio(d: { nombre: string; precio: number; duracionMin: number }): Errores {
  const errores: Errores = {}
  if (d.nombre.trim().length < 2) errores.nombre = 'Escribe el nombre del servicio.'
  if (!(d.precio > 0)) errores.precio = 'Pon un precio mayor que cero.'
  if (!(d.duracionMin >= 10 && d.duracionMin <= 480)) errores.duracionMin = 'Entre 10 y 480 minutos.'
  return errores
}

export function validarConfigPago(d: {
  yapeNumero: string
  yapeTitular: string
  whatsapp: string
  porcentajeAdelanto: number
  minutosParaPagar: number
}): Errores {
  const errores: Errores = {}
  const celular = /^9\d{8}$/
  if (!celular.test(soloDigitos(d.yapeNumero))) errores.yapeNumero = 'Escribe 9 dígitos, empezando con 9.'
  if (!celular.test(soloDigitos(d.whatsapp))) errores.whatsapp = 'Escribe 9 dígitos, empezando con 9.'
  if (d.yapeTitular.trim().length < 2) errores.yapeTitular = 'Escribe el nombre que aparece en Yape.'
  if (!(d.porcentajeAdelanto >= 10 && d.porcentajeAdelanto <= 100))
    errores.porcentajeAdelanto = 'Entre 10 y 100.'
  if (!(d.minutosParaPagar >= 5 && d.minutosParaPagar <= 1440)) errores.minutosParaPagar = 'Entre 5 y 1440 minutos.'
  return errores
}

/** Correo y contraseña, con los mismos límites que el backend. */
function validarAcceso(correo: string, clave: string, campoClave: string): Errores {
  const errores: Errores = {}
  if (!CORREO.test(correo.trim())) errores.correo = 'Escribe un correo válido.'
  if (clave.length < 8) errores[campoClave] = 'Usa al menos 8 caracteres.'
  else if (clave.length > 72) errores[campoClave] = 'Máximo 72 caracteres.'
  return errores
}

export function validarRegistroCliente(d: RegistroCliente): Errores {
  const { cliente, celular } = validarCliente({ cliente: d.nombre, celular: d.celular })
  const errores: Errores = {}
  if (cliente) errores.nombre = cliente
  if (celular) errores.celular = celular
  Object.assign(errores, validarAcceso(d.correo, d.clave, 'clave'))
  return errores
}

/** Alta de barbería por ADMIN_PLATAFORMA. Mismas reglas que CreateBarberiaRequest del backend. */
export function validarRegistroBarberia(d: RegistroBarberia): Errores {
  const errores: Errores = {}

  if (!aSlug(d.nombreBarberia)) errores.nombreBarberia = 'Escribe el nombre de la barbería.'
  else if (d.nombreBarberia.trim().length > 100) errores.nombreBarberia = 'Máximo 100 caracteres.'

  const { cliente, celular } = validarCliente({ cliente: d.nombreDueno, celular: d.celular })
  if (cliente) errores.nombreDueno = 'Escribe el nombre del dueño.'
  else if (d.nombreDueno.trim().length > 100) errores.nombreDueno = 'Máximo 100 caracteres.'
  if (celular) errores.celular = celular

  return { ...errores, ...validarAcceso(d.correo, d.claveTemporal, 'claveTemporal') }
}
