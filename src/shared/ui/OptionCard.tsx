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
        'cursor-pointer rounded-2xl border p-4 text-left transition',
        selected
          ? 'border-laton bg-laton/15 ring-1 ring-laton'
          : 'border-musgo bg-pino hover:border-laton/60',
        className,
      )}
      {...props}
    />
  )
}
