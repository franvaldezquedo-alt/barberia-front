import { useState, type FormEvent } from 'react'
import { validarCliente, type DatosCliente, type ErroresCliente } from '@/domain/rules/validacion'
import { Button } from '@/shared/ui/Button'
import { TextField } from '@/shared/ui/TextField'

interface Props {
  inicial?: DatosCliente
  enviando: boolean
  onSubmit: (datos: DatosCliente) => void
}

export function DatosClienteForm({ inicial, enviando, onSubmit }: Props) {
  const [datos, setDatos] = useState<DatosCliente>(inicial ?? { cliente: '', celular: '' })
  const [errores, setErrores] = useState<ErroresCliente>({})

  function enviar(e: FormEvent) {
    e.preventDefault()
    const nuevos = validarCliente(datos)
    setErrores(nuevos)
    if (!Object.keys(nuevos).length) onSubmit(datos)
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      <TextField
        label="Tu nombre"
        autoComplete="name"
        maxLength={60}
        value={datos.cliente}
        error={errores.cliente}
        onChange={(e) => setDatos({ ...datos, cliente: e.target.value })}
      />
      <TextField
        label="Celular"
        ayuda="Te escribiremos por WhatsApp si hace falta."
        type="tel"
        autoComplete="tel-national"
        placeholder="999 999 999"
        maxLength={11}
        value={datos.celular}
        error={errores.celular}
        onChange={(e) => setDatos({ ...datos, celular: e.target.value })}
      />
      <Button type="submit" className="w-full" disabled={enviando}>
        {enviando ? 'Reservando…' : 'Confirmar y pagar adelanto'}
      </Button>
    </form>
  )
}
