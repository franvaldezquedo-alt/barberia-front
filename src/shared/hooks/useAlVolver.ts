import { useEffect } from 'react'

/** Actualiza cuando la persona vuelve a la app, por ejemplo tras revisar su Yape. */
export function useAlVolver(actualizar: () => void) {
  useEffect(() => {
    const revisar = () => document.visibilityState === 'visible' && actualizar()
    document.addEventListener('visibilitychange', revisar)
    return () => document.removeEventListener('visibilitychange', revisar)
  }, [actualizar])
}
