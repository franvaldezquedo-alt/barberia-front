import { CircleCheck, Plus, Store } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { BarberiaCreada } from '@/domain/models'
import { claseBoton } from '@/shared/ui/Button'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { Titulo } from '@/shared/ui/Titulo'
import { useBarberiasAdmin } from './useBarberiasAdmin'

/** Barberías de la plataforma. Solo la ve el rol ADMIN_PLATAFORMA. */
export function AdminBarberiasPage() {
  const { data, loading, error, reload } = useBarberiasAdmin()
  const creada = (useLocation().state as { creada?: BarberiaCreada } | null)?.creada

  return (
    <div className="mx-auto max-w-2xl">
      <Titulo
        detalle="Solo tú puedes dar de alta barberías. Entrega al dueño su correo y contraseña temporal."
        accion={
          <Link to="/admin/nueva-barberia" className={claseBoton({ size: 'sm' })}>
            <Plus className="size-4" aria-hidden /> Registrar barbería
          </Link>
        }
      >
        Barberías
      </Titulo>

      {creada && (
        <div role="status" className="mb-5 flex gap-3 rounded-2xl bg-marca-suave p-4 text-sm">
          <CircleCheck className="size-5 shrink-0 text-marca" aria-hidden />
          <p>
            <strong>{creada.barberia.nombre}</strong> quedó registrada. El dueño ingresa con el correo{' '}
            <strong>{creada.admin.correo}</strong> y la contraseña temporal que definiste.
            {creada.barberia.slug && (
              <>
                {' '}Su enlace de reservas es{' '}
                <Link to={`/b/${creada.barberia.slug}`} className="enlace">/b/{creada.barberia.slug}</Link>.
              </>
            )}
          </p>
        </div>
      )}

      {loading ? (
        <Cargando />
      ) : !data ? (
        <ErrorCarga mensaje={error ?? 'Error'} onRetry={reload} />
      ) : !data.length ? (
        <Vacio>Aún no hay barberías registradas.</Vacio>
      ) : (
        <ul className="space-y-3">
          {data.map((b) => (
            <li key={b.id} className="tarjeta flex items-center gap-4 p-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-marca-suave text-marca">
                <Store className="size-6" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-bold">{b.nombre}</p>
                <p className="truncate text-sm text-suave">
                  {b.dueno} · {b.celular} · <span className="font-semibold text-tinta">{b.correo}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
