import type { Barbero, ConfigPago, Servicio } from '@/domain/models'

export const SERVICIOS: Servicio[] = [
  { id: 'corte', nombre: 'Corte clásico', descripcion: 'Tijera o máquina, con lavado y peinado.', precio: 25, duracionMin: 45 },
  { id: 'combo', nombre: 'Corte y barba', descripcion: 'El servicio completo con toalla caliente.', precio: 40, duracionMin: 60 },
  { id: 'barba', nombre: 'Ritual de barba', descripcion: 'Perfilado a navaja y aceite hidratante.', precio: 20, duracionMin: 30 },
  { id: 'nino', nombre: 'Corte para niño', descripcion: 'Con paciencia, para menores de 10 años.', precio: 18, duracionMin: 30 },
]

export const BARBEROS: Barbero[] = [
  { id: 'luis', nombre: 'Luis', especialidad: 'Cortes clásicos' },
  { id: 'marco', nombre: 'Marco', especialidad: 'Degradados' },
  { id: 'diego', nombre: 'Diego', especialidad: 'Barba y navaja' },
]

// DATOS DE EJEMPLO: reemplázalos por los de la barbería antes de publicar.
export const CONFIG_PAGO: ConfigPago = {
  yapeNumero: '900 000 000',
  yapeTitular: 'Titular de ejemplo',
  whatsapp: '51900000000',
  porcentajeAdelanto: 40,
  minutosParaPagar: 30,
}
