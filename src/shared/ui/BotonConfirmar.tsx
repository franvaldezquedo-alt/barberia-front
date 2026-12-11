import { useState } from 'react'
import { Button } from './Button'

interface Props {
  texto: string
  confirmacion: string
  onConfirm: () => Promise<void>
}

/** Pide un segundo toque antes de una acción que no se puede deshacer. */
export function BotonConfirmar({ texto, confirmacion, onConfirm }: Props) {
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState(false)

  return (
    <Button
      variant="ghost"
      onClick={() => {
        if (!confirmando) return setConfirmando(true)
        onConfirm().catch(() => setError(true))
      }}
    >
      {error ? 'No se pudo, reintentar' : confirmando ? confirmacion : texto}
    </Button>
  )
}
