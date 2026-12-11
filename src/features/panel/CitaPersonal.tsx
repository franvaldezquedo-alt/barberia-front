import { Check, ChevronRight, MessageCircle, Phone } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import type { Cita, EstadoManual } from '@/domain/models'
import { useEnvio } from '@/features/auth/useEnvio'
import { cn } from '@/shared/lib/cn'
import { aIso, fechaLarga, moneda } from '@/shared/lib/format'
import { enlaceChat } from '@/shared/lib/whatsapp'
import { BotonConfirmar } from '@/shared/ui/BotonConfirmar'
import { Button, claseBoton } from '@/shared/ui/Button'
import { EstadoCitaBadge } from '@/shared/ui/EstadoCitaBadge'
import { MensajeError } from '@/shared/ui/Estados'
import { Modal } from '@/shared/ui/Modal'
import { usePanel } from './PanelLayout'

const recordatorio = (c: Cita) =>
  `Hola ${c.cliente}, te recordamos tu cita en ${c.barberia.nombre}: ${c.servicio.nombre}, ${fechaLarga(c.fecha)} a las ${c.hora}. ¡Te esperamos!`

const AVISOS: Record<EstadoManual, string> = {
  ATENDIDA: 'Marcada como atendida',
  NO_ASISTIO: 'Marcada como "No vino"',
  ANULADA: 'Cita anulada',
  CONFIRMADA: 'Cita confirmada de nuevo',
}

interface Props {
  cita: Cita
  onCambio: () => void
  /** Muestra siempre los botones de atención, aunque aún no llegue la hora. */
  destacada?: boolean
}

/** Una cita vista por la barbería. Al tocarla se abre con todas sus acciones. */
export function CitaPersonal({ cita, onCambio, destacada }: Props) {
  const { agenda } = useServices()
  const { avisar, pagos } = usePanel()
  const { error, enviando, enviar } = useEnvio()
  const [abierta, setAbierta] = useState(false)

  const guardar = async (estado: EstadoManual) => {
    await agenda.cambiarEstado(cita.codigo, estado)
    onCambio()
    pagos.reload()
  }

  async function cambiar(estado: EstadoManual) {
    await guardar(estado)
    setAbierta(false)
    // Una cita anulada libera la hora y otro puede tomarla: esa no se deshace.
    avisar({ texto: AVISOS[estado], deshacer: estado === 'ANULADA' || estado === cita.estado ? undefined : () => guardar(cita.estado as EstadoManual) })
  }

  const hoy = aIso(new Date())
  const yaPuede = cita.estado === 'CONFIRMADA' && cita.fecha <= hoy
  const yaEsHora = yaPuede && new Date(`${cita.fecha}T${cita.hora}:00`).getTime() <= Date.now()
  const terminada = cita.estado === 'ATENDIDA' || cita.estado === 'NO_ASISTIO'
  const porCobrar = cita.servicio.precio - cita.adelanto

  const atencion = (
    <div className="grid grid-cols-2 gap-2">
      <Button variant="ghost" size="sm" disabled={enviando} onClick={() => enviar(() => cambiar('NO_ASISTIO'))}>No vino</Button>
      <Button size="sm" disabled={enviando} onClick={() => enviar(() => cambiar('ATENDIDA'))}>
        <Check className="size-5" aria-hidden /> Atendida
      </Button>
    </div>
  )

  return (
    <li className={cn('tarjeta', destacada && 'border-marca ring-1 ring-marca')}>
      <button type="button" aria-haspopup="dialog" onClick={() => setAbierta(true)} className={cn('flex min-h-18 w-full cursor-pointer items-center gap-3 p-4 text-left', terminada && 'opacity-60')}>
        <span className="w-14 shrink-0">
          <time className="block text-lg font-extrabold tabular-nums">{cita.hora}</time>
          <span className="block text-xs text-suave">{cita.servicio.duracionMin} min</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold wrap-break-word">{cita.cliente}</span>
          <span className="block text-sm text-suave">{cita.servicio.nombre} con {cita.barbero.nombre}</span>
          {cita.estado !== 'CONFIRMADA' && <span className="mt-1.5 inline-block"><EstadoCitaBadge estado={cita.estado} /></span>}
        </span>
        <ChevronRight className="size-5 shrink-0 text-suave" aria-hidden />
      </button>

      {yaPuede && (destacada || yaEsHora) && <div className="px-4 pb-4">{atencion}</div>}
      {error && !abierta && <div className="px-4 pb-4"><MensajeError>{error}</MensajeError></div>}

      {abierta && (
        <Modal titulo={cita.cliente} cerrarFuera onCerrar={() => setAbierta(false)}>
          <div className="space-y-4">
            <div>
              <p className="font-bold first-letter:uppercase">{fechaLarga(cita.fecha)}, {cita.hora}</p>
              <p className="text-suave">{cita.servicio.nombre} con {cita.barbero.nombre} · {cita.servicio.duracionMin} min</p>
              <p className="mt-2"><EstadoCitaBadge estado={cita.estado} /></p>
            </div>

            {cita.estado === 'CONFIRMADA' && (
              <dl className="rounded-xl bg-fondo p-4">
                <div className="flex items-baseline justify-between">
                  <dt className="font-bold">Cobrar en el local</dt>
                  <dd className="text-2xl font-extrabold">{moneda(porCobrar)}</dd>
                </div>
                {cita.adelanto > 0 && (
                  <div className="text-sm text-suave">Cuesta {moneda(cita.servicio.precio)} y ya pagó {moneda(cita.adelanto)}</div>
                )}
              </dl>
            )}

            {cita.celular && (
              <div className="grid grid-cols-2 gap-2">
                <a href={`tel:+51${cita.celular}`} className={claseBoton({ variant: 'ghost', size: 'sm' })}>
                  <Phone className="size-5" aria-hidden /> Llamar
                </a>
                <a href={enlaceChat(`51${cita.celular}`, cita.estado === 'CONFIRMADA' ? recordatorio(cita) : `Hola ${cita.cliente}, `)} target="_blank" rel="noreferrer" className={claseBoton({ variant: 'whatsapp', size: 'sm' })}>
                  <MessageCircle className="size-5" aria-hidden /> {cita.estado === 'CONFIRMADA' ? 'Recordar' : 'WhatsApp'}
                </a>
              </div>
            )}

            {yaPuede && atencion}
            {cita.estado === 'EN_REVISION' && <Link to="/pagos" className={claseBoton({}, 'w-full')}>Revisar su pago</Link>}
            {terminada && (
              <Button variant="ghost" className="w-full" disabled={enviando} onClick={() => enviar(() => cambiar('CONFIRMADA'))}>
                Me equivoqué, volver a confirmada
              </Button>
            )}
            {cita.estado === 'CONFIRMADA' && (
              <BotonConfirmar className="w-full" variant="peligro" texto="Anular cita" confirmacion="Sí, anular esta cita" onConfirm={() => cambiar('ANULADA')} />
            )}
            <MensajeError>{error}</MensajeError>
          </div>
        </Modal>
      )}
    </li>
  )
}
