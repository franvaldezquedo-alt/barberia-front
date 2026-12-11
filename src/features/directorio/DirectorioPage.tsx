import { ChevronRight, Scissors } from 'lucide-react'
import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { useAsync } from '@/shared/hooks/useAsync'
import { Cargando, ErrorCarga } from '@/shared/ui/Estados'
import { Titulo } from '@/shared/ui/Titulo'

export function DirectorioPage() {
  const { catalogo } = useServices()
  const cargar = useCallback(() => catalogo.listarBarberias(), [catalogo])
  const { data, loading, error, reload } = useAsync(cargar)

  return (
    <div className="mx-auto max-w-2xl">
      <Titulo detalle="Elige tu barbería y separa tu hora en un minuto. No necesitas cuenta.">
        Reserva tu próximo corte
      </Titulo>
      {loading ? (
        <Cargando />
      ) : !data ? (
        <ErrorCarga mensaje={error ?? 'Error'} onRetry={reload} />
      ) : (
        <ul className="space-y-3">
          {data.map((b) => (
            <li key={b.slug}>
              <Link to={`/b/${b.slug}`} className="tarjeta flex items-center gap-4 p-4 transition-colors hover:border-marca">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-marca-suave text-marca">
                  <Scissors className="size-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 text-lg font-bold">{b.nombre}</span>
                <span className="flex items-center gap-1 text-sm font-bold text-marca">
                  Reservar <ChevronRight className="size-5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-8 text-center text-suave">
        ¿Tienes una barbería? <Link to="/registrar-barberia" className="enlace">Regístrala aquí</Link>
      </p>
    </div>
  )
}
