import { Clock, MessageCircle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { Cita, ConfigPago } from '@/domain/models'
import { useEnvio } from '@/features/auth/useEnvio'
import { fechaLarga, moneda } from '@/shared/lib/format'
import { Button, claseBoton } from '@/shared/ui/Button'
import { MensajeError } from '@/shared/ui/Estados'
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
  const { error, enviando, enviar } = useEnvio()
  const limite = new Date(cita.expiraEn).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Falta un paso: paga {moneda(cita.adelanto)}</h1>
        <p className="mt-2 text-suave">
          {cita.servicio.nombre} con {cita.barbero.nombre}, {fechaLarga(cita.fecha)} a las {cita.hora}.
          {cita.servicio.precio > cita.adelanto && ` Los otros ${moneda(cita.servicio.precio - cita.adelanto)} los pagas en el local.`}
        </p>
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-ambar-suave px-4 py-3 text-sm font-bold text-ambar">
          <Clock className="size-5 shrink-0" aria-hidden /> Te guardamos el horario hasta las {limite}
        </p>
      </div>

      <ol className="space-y-4">
        <PasoPago numero={1} titulo={`Yapea ${moneda(cita.adelanto)} a este número`}>
          <NumeroYape numero={config.yapeNumero} titular={config.yapeTitular} />
          <p className="mt-2 text-sm text-suave">Antes de pagar, revisa que aparezca ese nombre.</p>
        </PasoPago>
        <PasoPago numero={2} titulo="Envía la captura por WhatsApp">
          <a href={enlaceWhatsapp(config.whatsapp, cita, operacion.trim())} target="_blank" rel="noreferrer" className={claseBoton({ variant: 'whatsapp' }, 'w-full')}>
            <MessageCircle className="size-5" aria-hidden /> Abrir WhatsApp
          </a>
        </PasoPago>
        <PasoPago numero={3} titulo="Avísanos que ya pagaste">
          <div className="space-y-3">
            <TextField label="Número de operación (opcional)" inputMode="numeric" maxLength={20} value={operacion} onChange={(e) => setOperacion(e.target.value)} />
            <Button className="w-full" onClick={() => enviar(() => onReportar(operacion.trim()))} disabled={enviando}>
              {enviando ? 'Enviando…' : 'Ya pagué'}
            </Button>
            <MensajeError>{error}</MensajeError>
          </div>
        </PasoPago>
      </ol>

      <p className="text-sm text-suave">
        Si avisas con 3 horas de anticipación puedes reprogramar o pedir la devolución; si no asistes, el adelanto no se
        devuelve.
      </p>
    </div>
  )
}

function PasoPago({ numero, titulo, children }: { numero: number; titulo: string; children: ReactNode }) {
  return (
    <li className="tarjeta p-5">
      <h2 className="mb-4 flex items-center gap-3 font-bold">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-marca text-sm text-white">{numero}</span>
        {titulo}
      </h2>
      {children}
    </li>
  )
}
