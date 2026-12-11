export const HORARIO = { apertura: '09:00', cierre: '20:00', intervaloMin: 30, diaCerrado: 0 }

export const aMinutos = (hora: string): number => {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

export const aHora = (minutos: number): string =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`

export interface Ocupado {
  inicio: string
  duracionMin: number
}

export const seCruzan = (a: Ocupado, b: Ocupado): boolean =>
  aMinutos(a.inicio) < aMinutos(b.inicio) + b.duracionMin &&
  aMinutos(b.inicio) < aMinutos(a.inicio) + a.duracionMin

/** Horas en las que un servicio cabe completo sin cruzarse con lo ocupado. */
export function horasLibres(duracionMin: number, ocupados: Ocupado[]): string[] {
  const horas: string[] = []
  const ultimoInicio = aMinutos(HORARIO.cierre) - duracionMin
  for (let m = aMinutos(HORARIO.apertura); m <= ultimoInicio; m += HORARIO.intervaloMin) {
    const candidata = { inicio: aHora(m), duracionMin }
    if (!ocupados.some((o) => seCruzan(candidata, o))) horas.push(candidata.inicio)
  }
  return horas
}
