import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

const VARIANTES = {
  primary: 'bg-marca text-white hover:bg-marca-oscura',
  ghost: 'border border-borde bg-tarjeta text-tinta hover:border-marca hover:text-marca',
  peligro: 'border border-borde bg-tarjeta text-peligro hover:border-peligro',
  whatsapp: 'bg-[#187a41] text-white hover:bg-[#126434]',
}

const TAMANOS = { md: 'min-h-12 px-6 text-base', sm: 'min-h-11 px-4 text-sm' }

interface Estilo {
  variant?: keyof typeof VARIANTES
  size?: keyof typeof TAMANOS
}

/** Clases de botón, para usarlas también en enlaces. */
export const claseBoton = ({ variant = 'primary', size = 'md' }: Estilo = {}, extra?: string) =>
  cn(
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl text-center font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40',
    VARIANTES[variant],
    TAMANOS[size],
    extra,
  )

type Props = ButtonHTMLAttributes<HTMLButtonElement> & Estilo

export function Button({ variant, size, className, type = 'button', ...props }: Props) {
  return <button type={type} className={claseBoton({ variant, size }, className)} {...props} />
}
