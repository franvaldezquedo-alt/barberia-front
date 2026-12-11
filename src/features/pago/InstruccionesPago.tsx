import { useState } from 'react'
import type { Cita, ConfigPago } from '@/domain/models'
import { fechaLarga, moneda } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { TextField } from '@/shared/ui/TextField'
import { enlaceWhatsapp } from './mensajeWhatsapp'
import { NumeroYape } from './NumeroYape'

interface Props {
  cita: Cita
  config: ConfigPago
  onReportar: (operacion: string) => Promise<void>
}

export function InstruccionesPago({ cita, config, onReportar }: Props) {
  const [operacion, setOperacion] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const limite = new Date(cita.expiraEn).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })

  async function reportar() {
    setEnviando(true)
    try {
      await onReportar(operacion.trim())
    } catch (e) {
      setError((e as Error).message)
      setEnviando(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h1 className="font-display text-3xl">Separa tu cita con {moneda(cita.adelanto)}</h1>
        <p className="mt-2 text-niebla">
          {cita.servicio.nombre} con {cita.barbero.nombre}, {fechaLarga(cita.fecha)} a las {cita.hora}.
          El saldo de {moneda(cita.servicio.precio - cita.adelanto)} lo pagas en el local.
        </p>
        <p className="mt-2 font-bold text-laton-claro">Te guardamos el horario hasta las {limite}</p>
      </div>

      <NumeroYape numero={config.yapeNumero} titular={config.yapeTitular} />

      <TextField
        label="Número de operación (opcional)"
        inputMode="numeric"
        maxLength={20}
        value={operacion}
        onChange={(e) => setOperacion(e.target.value)}
      />

      <div className="space-y-2">
        <a
          href={enlaceWhatsapp(config.whatsapp, cita, operacion.trim())}
          target="_blank"
          rel="noreferrer"
          className="block rounded-full bg-[#1f8f4e] px-6 py-3 text-center text-sm font-bold text-white"
        >
          1. Enviar captura por WhatsApp
        </a>
        <Button className="w-full" onClick={reportar} disabled={enviando}>
          2. Ya envié la captura
        </Button>
        {error && <p role="alert" className="text-sm text-cuero">{error}</p>}
      </div>

      <p className="text-center text-xs text-niebla">
        Verifica el nombre del titular antes de yapear. Si avisas con 3 horas de anticipación puedes
        reprogramar o pedir la devolución; si no asistes, el adelanto no se devuelve.
      </p>
    </div>
  )
}
