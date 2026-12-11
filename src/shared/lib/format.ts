export const moneda = (valor: number) => `S/ ${valor}`

export const aIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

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
