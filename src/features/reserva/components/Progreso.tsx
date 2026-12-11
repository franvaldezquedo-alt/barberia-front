import { ArrowLeft } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

interface Props {
  pasos: string[]
  actual: number // empieza en 1
  onVolver: () => void
}

export function Progreso({ pasos, actual, onVolver }: Props) {
  return (
    <div className="mb-6">
      <div className="flex min-h-11 items-center gap-1">
        {actual > 1 && (
          <button type="button" onClick={onVolver} className="-ml-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-2 text-sm font-bold text-marca">
            <ArrowLeft className="size-5" aria-hidden /> Atrás
          </button>
        )}
        <p className="ml-auto text-sm font-bold text-suave">Paso {actual} de {pasos.length}</p>
      </div>
      <div className="mt-1 flex gap-1.5" aria-hidden>
        {pasos.map((p, i) => (
          <span key={p} className={cn('h-1.5 flex-1 rounded-full', i < actual ? 'bg-marca' : 'bg-borde')} />
        ))}
      </div>
    </div>
  )
}
