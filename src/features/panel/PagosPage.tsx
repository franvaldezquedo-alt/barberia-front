import { useServices } from '@/app/ServicesContext'
import type { Cita } from '@/domain/models'
import { fechaLarga, moneda } from '@/shared/lib/format'
import { BotonConfirmar } from '@/shared/ui/BotonConfirmar'
import { CitaItem } from '@/shared/ui/CitaItem'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { Titulo } from '@/shared/ui/Titulo'
import { usePanel } from './PanelLayout'

export function PagosPage() {
  const { pagos } = usePanel()
  const { data, loading, error, reload } = pagos
  const porRevisar = data?.filter((c) => c.estado === 'EN_REVISION') ?? []
  const esperando = data?.filter((c) => c.estado === 'PENDIENTE_PAGO') ?? []

  return (
    <div className="max-w-3xl">
      <Titulo detalle="Revisa en tu Yape que el dinero haya entrado antes de confirmar. Una captura puede ser falsa.">Pagos</Titulo>
      {loading ? (
        <Cargando />
      ) : error ? (
        <ErrorCarga mensaje={error} onRetry={reload} />
      ) : (
        <>
          <h2 className="mb-3 text-lg font-extrabold">Por revisar</h2>
          {porRevisar.length ? <Lista citas={porRevisar} onCambio={reload} /> : <Vacio>No hay pagos por revisar.</Vacio>}
          {esperando.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-extrabold">El cliente aún no avisa</h2>
              <p className="mb-3 text-sm text-suave">Si no paga a tiempo, la hora se libera sola.</p>
              <Lista citas={esperando} onCambio={reload} />
            </section>
          )}
        </>
      )}
    </div>
  )
}

function Lista({ citas, onCambio }: { citas: Cita[]; onCambio: () => void }) {
  const { agenda } = useServices()
  async function resolver(accion: Promise<void>) {
    await accion
    onCambio()
  }
  return (
    <ul className="space-y-3">
      {citas.map((c) => (
        <CitaItem
          key={c.codigo}
          cita={c}
          titulo={`${c.cliente} · ${moneda(c.adelanto)}`}
          detalle={[fechaLarga(c.fecha), `${c.servicio.nombre} con ${c.barbero.nombre}`, c.celular, c.operacion && `operación ${c.operacion}`].filter(Boolean).join(' · ')}
          accion={
            <>
              <BotonConfirmar variant="peligro" texto="Rechazar" confirmacion="Sí, liberar la hora" onConfirm={() => resolver(agenda.rechazarPago(c.codigo))} />
              <BotonConfirmar variant="primary" texto="Pago recibido" confirmacion="Sí, entró el dinero" onConfirm={() => resolver(agenda.confirmarPago(c.codigo))} />
            </>
          }
        />
      ))}
    </ul>
  )
}
