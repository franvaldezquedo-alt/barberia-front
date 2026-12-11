import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { fechaLarga } from '@/shared/lib/format'
import { useAsync } from '@/shared/hooks/useAsync'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { InstruccionesPago } from './InstruccionesPago'

const MENSAJES = {
  EN_REVISION: ['Estamos revisando tu pago', 'Te confirmaremos por WhatsApp. Tu horario sigue separado.'],
  CONFIRMADA: ['¡Cita confirmada!', 'Te esperamos.'],
  EXPIRADA: ['La reserva venció', 'No recibimos el aviso de pago a tiempo. Si ya yapeaste, escríbenos.'],
  ANULADA: ['Cita anulada', 'Si ya habías pagado, escríbenos por WhatsApp.'],
}

export function PagoPage() {
  const { codigo = '' } = useParams()
  const { citas, catalogo } = useServices()
  const cargar = useCallback(
    async () => {
      const cita = await citas.buscarPorCodigo(codigo)
      const config = cita ? await catalogo.obtenerConfigPago(cita.barberia.slug) : null
      return { cita, config }
    },
    [citas, catalogo, codigo],
  )
  const { data, loading, error, reload } = useAsync(cargar)

  if (loading) return <Cargando />
  if (!data) return <ErrorCarga mensaje={error ?? 'Error'} onRetry={reload} />
  const { cita, config } = data
  if (!cita || !config) return <Vacio>No encontramos esa reserva.</Vacio>

  return (
    <div className="mx-auto max-w-md">
      {cita.estado === 'PENDIENTE_PAGO' ? (
        <InstruccionesPago
          cita={cita}
          config={config}
          onReportar={async (operacion) => {
            await citas.reportarPago(cita.codigo, operacion)
            reload()
          }}
        />
      ) : (
        <div className="rounded-3xl border border-laton/50 bg-pino p-8 text-center">
          <h1 className="font-display text-3xl">{MENSAJES[cita.estado][0]}</h1>
          <p className="mt-3 text-niebla">{MENSAJES[cita.estado][1]}</p>
          <p className="mt-4 text-sm first-letter:uppercase">
            {fechaLarga(cita.fecha)}, {cita.hora} · código <strong className="text-laton-claro">{cita.codigo}</strong>
          </p>
          <div className="mt-6 flex justify-center gap-4 text-sm font-bold">
            <button type="button" onClick={reload} className="cursor-pointer underline">Actualizar estado</button>
            <Link to="/mis-citas" className="underline">Mis citas</Link>
          </div>
        </div>
      )}
    </div>
  )
}
