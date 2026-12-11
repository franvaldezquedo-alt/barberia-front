import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export function NumeroYape({ numero, titular }: { numero: string; titular: string }) {
  const [copiado, setCopiado] = useState(false)

  // En http (p. ej. desde el celular en tu red local) el portapapeles puede no estar disponible.
  async function copiar() {
    try {
      await navigator.clipboard.writeText(numero.replace(/\s/g, ''))
      setCopiado(true)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <div className="rounded-2xl bg-[#6f2c86] p-5 text-center text-white">
      <p className="text-sm">Yapea a este número</p>
      <p className="my-1 font-display text-4xl tracking-wide select-all">{numero}</p>
      <p className="text-sm">{titular}</p>
      <button type="button" onClick={copiar} className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#6f2c86]">
        {copiado ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {copiado ? 'Copiado' : 'Copiar número'}
      </button>
    </div>
  )
}
