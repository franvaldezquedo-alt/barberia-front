import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/cn'

const VARIANTES = {
  primary: 'bg-laton text-noche hover:bg-laton-claro',
  ghost: 'border border-musgo text-hueso hover:border-laton',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTES }

export function Button({ variant = 'primary', className, type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(
        'cursor-pointer rounded-full px-6 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40',
        VARIANTES[variant],
        className,
      )}
      {...props}
    />
  )
}
