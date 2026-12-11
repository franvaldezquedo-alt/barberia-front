export const moneda = (valor: number) => `S/\u00a0${valor}`

export const aIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function sumarDias(iso: string, dias: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + dias)
  return aIso(d)
}

export const fecha = (iso: string, opciones: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('es-PE', opciones)

export const fechaLarga = (iso: string) =>
  fecha(iso, { weekday: 'long', day: 'numeric', month: 'long' })

export function proximosDias(cantidad: number, diaCerrado: number): string[] {
  const dias: string[] = []
  for (const d = new Date(); dias.length < cantidad; d.setDate(d.getDate() + 1)) {
    if (d.getDay() !== diaCerrado) dias.push(aIso(d))
  }
  return dias
}
