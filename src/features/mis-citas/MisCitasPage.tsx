import { Link } from 'react-router-dom'
import type { Cita } from '@/domain/models'
import { useAuth } from '@/features/auth/AuthContext'
import { aIso, fechaLarga } from '@/shared/lib/format'
import { BotonConfirmar } from '@/shared/ui/BotonConfirmar'
import { claseBoton } from '@/shared/ui/Button'
import { CitaItem } from '@/shared/ui/CitaItem'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { Titulo } from '@/shared/ui/Titulo'
import { useMisCitas } from './useMisCitas'

const VIGENTES = ['PENDIENTE_PAGO', 'EN_REVISION', 'CONFIRMADA']
const dia = (c: Cita) => fechaLarga(c.fecha).replace(/^./, (l) => l.toUpperCase())

export function MisCitasPage() {
  const { data, loading, error, reload, anular } = useMisCitas()
  const { sesion } = useAuth()
  const hoy = aIso(new Date())
  const esProxima = (c: Cita) => VIGENTES.includes(c.estado) && c.fecha >= hoy
  const proximas = data?.filter(esProxima) ?? []
  const anteriores = data?.filter((c) => !esProxima(c)).reverse() ?? []

  return (
    <div className="mx-auto max-w-2xl">
      <Titulo accion={<Link to="/" className={claseBoton({ size: 'sm' })}>Reservar una cita</Link>}>Mis citas</Titulo>
      {!sesion && (
        <div className="mb-5 rounded-2xl border border-borde bg-tarjeta p-4 text-sm">
          <p className="text-suave">
            Ves solo las citas hechas en este equipo. Si quieres tu historial completo desde cualquier celular,{' '}
            <Link to="/crear-cuenta?volver=/mis-citas" className="enlace">crea una cuenta gratis</Link> (es opcional) o{' '}
            <Link to="/ingresar?volver=/mis-citas" className="enlace">ingresa</Link>.
          </p>
        </div>
      )}
      {loading ? (
        <Cargando />
      ) : error ? (
        <ErrorCarga mensaje={error} onRetry={reload} />
      ) : (
        <>
          {proximas.length ? (
            <ul className="space-y-3">
              {proximas.map((c) => (
                <CitaItem
                  key={c.codigo}
                  cita={c}
                  titulo={dia(c)}
                  detalle={`${c.servicio.nombre} con ${c.barbero.nombre} · ${c.barberia.nombre} · código ${c.codigo}`}
                  accion={
                    <>
                      <BotonConfirmar variant="peligro" texto="Anular cita" confirmacion="Sí, anular" onConfirm={() => anular(c.codigo)} />
                      {c.estado === 'PENDIENTE_PAGO' && (
                        <Link to={`/pago/${c.codigo}`} className={claseBoton({ size: 'sm' })}>
                          Pagar adelanto
                        </Link>
                      )}
                    </>
                  }
                />
              ))}
            </ul>
          ) : (
            <Vacio>No tienes citas próximas.</Vacio>
          )}
          {anteriores.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 text-lg font-extrabold">Anteriores</h2>
              <ul className="space-y-3">
                {anteriores.map((c) => (
                  <CitaItem
                    key={c.codigo}
                    cita={c}
                    titulo={dia(c)}
                    detalle={`${c.servicio.nombre} con ${c.barbero.nombre} · ${c.barberia.nombre}`}
                    accion={<Link to={`/b/${c.barberia.slug}`} className={claseBoton({ variant: 'ghost', size: 'sm' })}>Reservar de nuevo</Link>}
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}
