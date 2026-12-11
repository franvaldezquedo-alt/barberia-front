import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { fechaLarga } from '@/shared/lib/format'
import { CitaItem } from '@/shared/ui/CitaItem'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { BotonConfirmar } from '@/shared/ui/BotonConfirmar'
import { useMisCitas } from './useMisCitas'

export function MisCitasPage() {
  const { data, loading, error, reload, anular } = useMisCitas()
  const { sesion } = useAuth()

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 font-display text-4xl">Mis citas</h1>
      {!sesion && (
        <p className="mb-4 text-sm text-niebla">
          Ves las citas hechas en este equipo. <Link to="/crear-cuenta" className="font-bold text-laton-claro underline">Crea una cuenta</Link> para guardar las próximas.
        </p>
      )}
      {loading ? (
        <Cargando />
      ) : error ? (
        <ErrorCarga mensaje={error} onRetry={reload} />
      ) : !data?.length ? (
        <Vacio>
          Aún no tienes citas. <Link to="/" className="font-bold text-laton-claro underline">Reserva la primera</Link>.
        </Vacio>
      ) : (
        <ul className="space-y-3">
          {data.map((c) => (
            <CitaItem
              key={c.codigo}
              cita={c}
              titulo={`${c.barberia.nombre} · ${c.servicio.nombre} con ${c.barbero.nombre}`}
              detalle={`${fechaLarga(c.fecha)} · ${c.codigo}`}
              accion={
                <>
                  {c.estado === 'PENDIENTE_PAGO' && (
                    <Link to={`/pago/${c.codigo}`} className="rounded-full bg-laton px-6 py-3 text-sm font-bold text-noche">
                      Pagar adelanto
                    </Link>
                  )}
                  <BotonConfirmar texto="Anular" confirmacion="Sí, anular" onConfirm={() => anular(c.codigo)} />
                </>
              }
            />
          ))}
        </ul>
      )}
    </div>
  )
}
