import { ChevronRight, Scissors } from 'lucide-react'
import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { useAsync } from '@/shared/hooks/useAsync'
import { Cargando, ErrorCarga } from '@/shared/ui/Estados'

export function DirectorioPage() {
  const { catalogo } = useServices()
  const cargar = useCallback(() => catalogo.listarBarberias(), [catalogo])
  const { data, loading, error, reload } = useAsync(cargar)

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-4xl">¿Dónde te atiendes hoy?</h1>
      <p className="mt-2 mb-6 text-niebla">Elige tu barbería y separa tu hora.</p>
      {loading ? (
        <Cargando />
      ) : !data ? (
        <ErrorCarga mensaje={error ?? 'Error'} onRetry={reload} />
      ) : (
        <ul className="space-y-3">
          {data.map((b) => (
            <li key={b.slug}>
              <Link to={`/b/${b.slug}`} className="flex items-center gap-4 rounded-2xl border border-musgo bg-pino p-5 transition hover:border-laton">
                <Scissors className="size-6 text-laton" aria-hidden />
                <span className="min-w-0 flex-1 font-display text-2xl">{b.nombre}</span>
                <ChevronRight className="size-5 text-niebla" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-8 text-center text-niebla">
        ¿Tienes una barbería? <Link to="/registrar-barberia" className="font-bold text-laton-claro underline">Regístrala aquí</Link>
      </p>
    </div>
  )
}
