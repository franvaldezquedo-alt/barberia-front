import { useId, type InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }

export function TextField({ label, error, ...props }: Props) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full rounded-xl border border-musgo bg-noche px-4 py-3 placeholder:text-niebla/50 aria-invalid:border-cuero"
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-cuero">
          {error}
        </p>
      )}
    </div>
  )
}
