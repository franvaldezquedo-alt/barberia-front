import type { FormEvent, ReactNode } from 'react'
import { Button } from '@/shared/ui/Button'
import { MensajeError } from '@/shared/ui/Estados'

interface Props {
  titulo: string
  accion: string
  error: string | null
  enviando: boolean
  onSubmit: () => void
  children: ReactNode
  intro?: ReactNode
  pie?: ReactNode
}

export function FormularioCuenta({ titulo, accion, error, enviando, onSubmit, children, intro, pie }: Props) {
  function enviar(e: FormEvent) {
    e.preventDefault()
    onSubmit()
  }

  return (
    <div className="mx-auto max-w-md tarjeta p-6 sm:p-8">
      <h1 className="mb-4 text-2xl font-extrabold tracking-tight">{titulo}</h1>
      {intro && <div className="mb-6">{intro}</div>}
      <form onSubmit={enviar} noValidate className="space-y-4">
        {children}
        <MensajeError>{error}</MensajeError>
        <Button type="submit" className="w-full" disabled={enviando}>
          {enviando ? 'Un momento…' : accion}
        </Button>
      </form>
      {pie && <div className="mt-5 space-y-2 text-center text-sm text-suave">{pie}</div>}
    </div>
  )
}
