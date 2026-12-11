import { useState } from 'react'
import { Button } from './Button'

interface Props {
  texto: string
  confirmacion: string
  onConfirm: () => Promise<void>
  className?: string
  variant?: 'primary' | 'ghost' | 'peligro'
}

/** Pide un segundo toque antes de una acción que no se puede deshacer. */
export function BotonConfirmar({ texto, confirmacion, onConfirm, className, variant = 'ghost' }: Props) {
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(false)

  async function pulsar() {
    if (!confirmando) return setConfirmando(true)
    setEnviando(true)
    setError(false)
    try {
      await onConfirm()
      setConfirmando(false)
    } catch {
      setError(true)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Button
      variant={variant}
      size="sm"
      className={className}
      disabled={enviando}
      onClick={pulsar}
      onBlur={() => !enviando && setConfirmando(false)}
    >
      {error ? 'No se pudo, reintentar' : confirmando ? confirmacion : texto}
    </Button>
  )
}
