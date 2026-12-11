import { useCallback } from 'react'
import { useServices } from '@/app/ServicesContext'
import { useAsync } from '@/shared/hooks/useAsync'
import { fechaLarga, moneda } from '@/shared/lib/format'
import { BotonConfirmar } from '@/shared/ui/BotonConfirmar'
import { CitaItem } from '@/shared/ui/CitaItem'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'

export function PorValidar({ onCambio }: { onCambio: () => void }) {
  const { agenda } = useServices()
  const cargar = useCallback(() => agenda.listarPorValidar(), [agenda])
  const { data, loading, error, reload } = useAsync(cargar)

  async function resolver(accion: Promise<void>) {
    await accion
    reload()
    onCambio()
  }

  return (
    <section className="mb-10">
      <h2 className="mb-1 font-display text-2xl">Pagos por validar</h2>
      <p className="mb-4 text-sm text-niebla">
        Antes de confirmar, revisa en tu Yape que el dinero haya entrado. Una captura puede ser falsa.
      </p>
      {loading ? (
        <Cargando />
      ) : error ? (
        <ErrorCarga mensaje={error} onRetry={reload} />
      ) : !data?.length ? (
        <Vacio>No hay pagos pendientes.</Vacio>
      ) : (
        <ul className="space-y-3">
          {data.map((c) => (
            <CitaItem
              key={c.codigo}
              cita={c}
              titulo={`${c.cliente} · ${moneda(c.adelanto)}`}
              detalle={[fechaLarga(c.fecha), c.celular, c.codigo, c.operacion && `Op. ${c.operacion}`].filter(Boolean).join(' · ')}
              accion={
                <>
                  <BotonConfirmar texto="Pago recibido" confirmacion="Sí, entró el dinero" onConfirm={() => resolver(agenda.confirmarPago(c.codigo))} />
                  <BotonConfirmar texto="Rechazar" confirmacion="Sí, liberar horario" onConfirm={() => resolver(agenda.rechazarPago(c.codigo))} />
                </>
              }
            />
          ))}
        </ul>
      )}
    </section>
  )
}
