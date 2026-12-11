import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'

interface Comun {
  label: string
  error?: string
  ayuda?: string
}

const CONTROL =
  'min-h-12 w-full rounded-xl border border-borde bg-tarjeta px-4 text-base placeholder:text-suave/60 hover:border-suave/60 aria-invalid:border-peligro'

function Campo({ id, label, error, ayuda, children }: Comun & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      {children}
      {(error || ayuda) && (
        <p id={`${id}-nota`} className={error ? 'mt-1.5 text-sm text-peligro' : 'mt-1.5 text-sm text-suave'}>
          {error ?? ayuda}
        </p>
      )}
    </div>
  )
}

export function TextField({ label, error, ayuda, ...props }: InputHTMLAttributes<HTMLInputElement> & Comun) {
  const id = useId()
  return (
    <Campo id={id} label={label} error={error} ayuda={ayuda}>
      <input id={id} aria-invalid={!!error} aria-describedby={error || ayuda ? `${id}-nota` : undefined} className={CONTROL} {...props} />
    </Campo>
  )
}

export function SelectField({ label, error, ayuda, ...props }: SelectHTMLAttributes<HTMLSelectElement> & Comun) {
  const id = useId()
  return (
    <Campo id={id} label={label} error={error} ayuda={ayuda}>
      <select id={id} aria-invalid={!!error} aria-describedby={error || ayuda ? `${id}-nota` : undefined} className={CONTROL} {...props} />
    </Campo>
  )
}
