import type { FormEvent, ReactNode } from 'react'
import { env } from '@/config/env'
import { Button } from '@/shared/ui/Button'

interface Props {
  titulo: string
  accion: string
  error: string | null
  enviando: boolean
  onSubmit: () => void
  children: ReactNode
  pie?: ReactNode
}

export function FormularioCuenta({ titulo, accion, error, enviando, onSubmit, children, pie }: Props) {
  function enviar(e: FormEvent) {
    e.preventDefault()
    onSubmit()
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-musgo bg-pino p-6 sm:p-8">
      <h1 className="mb-6 font-display text-3xl">{titulo}</h1>
      <form onSubmit={enviar} noValidate className="space-y-4">
        {children}
        {error && <p role="alert" className="text-sm text-cuero">{error}</p>}
        <Button type="submit" className="w-full" disabled={enviando}>
          {enviando ? 'Un momento…' : accion}
        </Button>
      </form>
      {pie && <div className="mt-5 space-y-2 text-center text-sm text-niebla">{pie}</div>}
      {env.dataSource === 'mock' && (
        <p className="mt-4 text-center text-xs text-niebla">Demo: los datos quedan en este navegador. No uses una contraseña real.</p>
      )}
    </div>
  )
}
