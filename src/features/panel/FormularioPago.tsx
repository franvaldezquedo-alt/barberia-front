import { useState, type FormEvent } from 'react'
import type { ConfigPago } from '@/domain/models'
import { soloDigitos, validarConfigPago, type Errores } from '@/domain/rules/validacion'
import { useEnvio } from '@/features/auth/useEnvio'
import { Button } from '@/shared/ui/Button'
import { MensajeError } from '@/shared/ui/Estados'
import { TextField } from '@/shared/ui/TextField'

export function FormularioPago({ inicial, onGuardar }: { inicial: ConfigPago; onGuardar: (c: ConfigPago) => Promise<void> }) {
  const [datos, setDatos] = useState({
    yapeNumero: inicial.yapeNumero,
    yapeTitular: inicial.yapeTitular,
    whatsapp: inicial.whatsapp.replace(/^51/, ''),
    porcentajeAdelanto: String(inicial.porcentajeAdelanto),
    minutosParaPagar: String(inicial.minutosParaPagar),
  })
  const [errores, setErrores] = useState<Errores>({})
  const [guardado, setGuardado] = useState(false)
  const { error, enviando, enviar } = useEnvio()

  const campo = (clave: keyof typeof datos) => ({
    value: datos[clave],
    error: errores[clave],
    onChange: (e: { target: { value: string } }) => {
      setGuardado(false)
      setDatos({ ...datos, [clave]: e.target.value })
    },
  })

  function guardar(e: FormEvent) {
    e.preventDefault()
    const config = {
      ...datos,
      yapeTitular: datos.yapeTitular.trim(),
      porcentajeAdelanto: Number(datos.porcentajeAdelanto),
      minutosParaPagar: Number(datos.minutosParaPagar),
    }
    const nuevos = validarConfigPago(config)
    setErrores(nuevos)
    if (Object.keys(nuevos).length) return
    enviar(async () => {
      await onGuardar({ ...config, whatsapp: `51${soloDigitos(config.whatsapp)}` })
      setGuardado(true)
    })
  }

  return (
    <form onSubmit={guardar} noValidate className="tarjeta space-y-4 p-5">
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField label="Número de Yape" type="tel" maxLength={11} {...campo('yapeNumero')} />
        <TextField label="Titular del Yape" maxLength={60} {...campo('yapeTitular')} />
        <TextField label="WhatsApp" type="tel" maxLength={11} {...campo('whatsapp')} />
        <TextField label="Adelanto (%)" type="number" min={10} max={100} {...campo('porcentajeAdelanto')} />
        <TextField label="Minutos para pagar" type="number" min={5} ayuda="Pasado ese tiempo, la hora se libera." {...campo('minutosParaPagar')} />
      </div>
      <MensajeError>{error}</MensajeError>
      <div className="flex items-center gap-4">
        <Button type="submit" className="flex-1 sm:flex-none" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar cambios'}</Button>
        <p role="status" className="text-sm font-bold text-marca">{guardado && 'Guardado'}</p>
      </div>
    </form>
  )
}
