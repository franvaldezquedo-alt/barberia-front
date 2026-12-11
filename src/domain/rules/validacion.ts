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

export function validarRegistroCliente(d: { nombre: string; celular: string; clave: string }): Errores {
  const { cliente, celular } = validarCliente({ cliente: d.nombre, celular: d.celular })
  const errores: Errores = {}
  if (cliente) errores.nombre = cliente
  if (celular) errores.celular = celular
  if (d.clave.length < 8) errores.clave = 'Usa al menos 8 caracteres.'
  return errores
}

export function validarRegistroBarberia(d: {
  nombreBarberia: string
  nombreDueno: string
  celular: string
  usuario: string
  clave: string
  barberos: string[]
}): Errores {
  const errores = validarRegistroCliente({ nombre: d.nombreDueno, celular: d.celular, clave: d.clave })
  if (errores.nombre) {
    errores.nombreDueno = errores.nombre
    delete errores.nombre
  }
  if (!aSlug(d.nombreBarberia)) errores.nombreBarberia = 'Escribe el nombre de tu barbería.'
  if (!/^[a-z0-9._-]{4,30}$/i.test(d.usuario))
    errores.usuario = 'De 4 a 30 letras o números, sin espacios.'
  else if (/^9\d{8}$/.test(d.usuario)) errores.usuario = 'No uses un número de celular como usuario.'
  if (!d.barberos.length) errores.barberos = 'Agrega al menos un barbero.'
  return errores
}
