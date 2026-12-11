import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { useAuth } from '@/features/auth/AuthContext'
import { fechaLarga } from '@/shared/lib/format'
import { useAsync } from '@/shared/hooks/useAsync'
import { Button, claseBoton } from '@/shared/ui/Button'
import { EstadoCitaBadge } from '@/shared/ui/EstadoCitaBadge'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { InstruccionesPago } from './InstruccionesPago'

const MENSAJES = {
  EN_REVISION: ['Estamos revisando tu pago', 'Te confirmaremos por WhatsApp. Tu horario sigue separado.'],
  CONFIRMADA: ['¡Cita confirmada!', 'Te esperamos.'],
  ATENDIDA: ['¡Gracias por venir!', 'Esperamos verte pronto.'],
  NO_ASISTIO: ['No llegaste a tu cita', 'Puedes reservar otra cuando quieras.'],
  EXPIRADA: ['La reserva venció', 'No recibimos el aviso de pago a tiempo. Si ya yapeaste, escríbenos.'],
  ANULADA: ['Cita anulada', 'Si ya habías pagado, escríbenos por WhatsApp.'],
}

export function PagoPage() {
  const { codigo = '' } = useParams()
  const { citas, catalogo } = useServices()
  const { sesion } = useAuth()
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
        <div className="tarjeta p-8 text-center">
          <EstadoCitaBadge estado={cita.estado} />
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">{MENSAJES[cita.estado][0]}</h1>
          <p className="mt-2 text-suave">{MENSAJES[cita.estado][1]}</p>
          <div className="my-6 rounded-xl bg-fondo p-4">
            <p className="font-bold first-letter:uppercase">{fechaLarga(cita.fecha)}, {cita.hora}</p>
            <p className="mt-1 text-sm text-suave">{cita.servicio.nombre} con {cita.barbero.nombre}</p>
            <p className="mt-1 text-sm text-suave">Código <strong className="text-tinta">{cita.codigo}</strong></p>
          </div>
          <div className="grid gap-2">
            <Link to="/mis-citas" className={claseBoton()}>Ver mis citas</Link>
            {cita.estado === 'EN_REVISION' && <Button variant="ghost" onClick={reload}>Actualizar estado</Button>}
          </div>
          {!sesion && (
            <p className="mt-6 text-sm text-suave">
              ¿Quieres guardar tu historial de citas?{' '}
              <Link
                to={`/crear-cuenta?${new URLSearchParams({ nombre: cita.cliente, celular: cita.celular, volver: '/mis-citas' })}`}
                className="enlace"
              >
                Crea tu cuenta (opcional)
              </Link>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
