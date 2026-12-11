import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }

/** Opción seleccionable, base de servicios, barberos, días y horas. */
export function OptionCard({ selected, className, ...props }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'cursor-pointer rounded-2xl border text-left transition-colors',
        selected ? 'border-marca bg-marca-suave ring-1 ring-marca' : 'border-borde bg-tarjeta hover:border-marca',
        className,
      )}
      {...props}
    />
  )
}
