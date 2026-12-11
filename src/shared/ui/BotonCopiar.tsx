import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { Button } from './Button'

export function BotonCopiar({ texto, etiqueta }: { texto: string; etiqueta: string }) {
  const [estado, setEstado] = useState<'listo' | 'copiado' | 'error'>('listo')

  // En http (p. ej. desde el celular en tu red local) el portapapeles puede no estar disponible.
  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto)
      setEstado('copiado')
    } catch {
      setEstado('error')
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={copiar}>
      {estado === 'copiado' ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      {estado === 'copiado' ? 'Copiado' : estado === 'error' ? 'Cópialo a mano' : etiqueta}
    </Button>
  )
}
