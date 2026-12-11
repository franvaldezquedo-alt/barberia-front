import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  titulo: string
  onCerrar: () => void
  /** Cerrar al tocar fuera. No lo uses en formularios: se perdería lo escrito. */
  cerrarFuera?: boolean
  children: ReactNode
}

/** Hoja que sube desde abajo en celular y ventana centrada en pantallas grandes. Móntala solo cuando deba verse. */
export function Modal({ titulo, onCerrar, cerrarFuera, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogo = ref.current
    dialogo?.showModal()
    return () => dialogo?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onClick={(e) => cerrarFuera && e.target === e.currentTarget && onCerrar()}
      onCancel={(e) => {
        e.preventDefault()
        onCerrar()
      }}
      className="hoja mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-none overscroll-contain rounded-t-3xl bg-tarjeta text-tinta backdrop:bg-tinta/50 sm:m-auto sm:max-w-md sm:rounded-2xl"
    >
      <div className="px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6">
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-borde sm:hidden" aria-hidden />
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="min-w-0 text-xl font-extrabold wrap-break-word">{titulo}</h2>
          <button type="button" aria-label="Cerrar" onClick={onCerrar} className="-mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-suave hover:bg-fondo">
            <X className="size-6" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
