import { useReducer } from 'react'

export interface Seleccion {
  servicioId: string | null
  barberoId: string | null
  fecha: string
  hora: string | null
}

type Accion =
  | { type: 'servicio'; id: string }
  | { type: 'barbero'; id: string | null }
  | { type: 'fecha'; fecha: string }
  | { type: 'hora'; hora: string | null }

// Cambiar servicio, barbero o fecha invalida la hora elegida.
function reducer(s: Seleccion, a: Accion): Seleccion {
  switch (a.type) {
    case 'servicio':
      return { ...s, servicioId: a.id, hora: null }
    case 'barbero':
      return { ...s, barberoId: a.id, hora: null }
    case 'fecha':
      return { ...s, fecha: a.fecha, hora: null }
    case 'hora':
      return { ...s, hora: a.hora }
  }
}

export function useReservaForm(fechaInicial: string) {
  return useReducer(reducer, {
    servicioId: null,
    barberoId: null,
    fecha: fechaInicial,
    hora: null,
  })
}
