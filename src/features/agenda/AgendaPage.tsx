import { useCallback, useState } from 'react'
import { useServices } from '@/app/ServicesContext'
import { useAuth } from '@/features/auth/AuthContext'
import { useAsync } from '@/shared/hooks/useAsync'
import { aIso, fechaLarga, moneda } from '@/shared/lib/format'
import { CitaItem } from '@/shared/ui/CitaItem'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { TextField } from '@/shared/ui/TextField'
import { PorValidar } from './PorValidar'

export function AgendaPage() {
  const { agenda } = useServices()
  const { sesion } = useAuth()
  const enlace = `${window.location.href.split('#')[0]}#/b/${sesion?.barberiaSlug}`
  const [fecha, setFecha] = useState(() => aIso(new Date()))
  const cargar = useCallback(() => agenda.listarPorFecha(fecha), [agenda, fecha])
  const { data, loading, error, reload } = useAsync(cargar)
  const total = data?.filter((c) => c.estado === 'CONFIRMADA').reduce((suma, c) => suma + c.servicio.precio, 0) ?? 0

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 font-display text-4xl">Agenda del local</h1>
      <p className="-mt-3 mb-8 text-sm text-niebla">
        Enlace para tus clientes: <span className="break-all text-laton-claro select-all">{enlace}</span>
      </p>
      <PorValidar onCambio={reload} />
      <TextField label="Fecha" type="date" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} />
      <p className="my-4 text-niebla first-letter:uppercase">
        {fechaLarga(fecha)}
        {data && ` · ${data.length} citas · ${moneda(total)} confirmados`}
      </p>
      {loading ? (
        <Cargando />
      ) : error ? (
        <ErrorCarga mensaje={error} onRetry={reload} />
      ) : !data?.length ? (
        <Vacio>No hay citas para este día.</Vacio>
      ) : (
        <ul className="space-y-3">
          {data.map((c) => (
            <CitaItem
              key={c.codigo}
              cita={c}
              titulo={c.cliente}
              detalle={[`${c.servicio.nombre} con ${c.barbero.nombre}`, c.celular].filter(Boolean).join(' · ')}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
