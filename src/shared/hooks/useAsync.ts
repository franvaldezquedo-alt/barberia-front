import { useCallback, useEffect, useRef, useState } from 'react'

interface Estado<T> {
  data: T | null
  error: string | null
  loading: boolean
}

/**
 * Ejecuta una carga asíncrona e ignora respuestas que lleguen tarde. `load` debe ser estable.
 * Al recargar lo mismo se conservan los datos en pantalla, para que no parpadee.
 */
export function useAsync<T>(load: () => Promise<T>) {
  const [estado, setEstado] = useState<Estado<T>>({ data: null, error: null, loading: true })
  const [version, setVersion] = useState(0)
  const anterior = useRef(load)

  useEffect(() => {
    let vigente = true
    const mismaCarga = anterior.current === load
    anterior.current = load
    setEstado((e) => (mismaCarga && e.data !== null ? e : { data: null, error: null, loading: true }))
    load().then(
      (data) => vigente && setEstado({ data, error: null, loading: false }),
      (e: Error) => vigente && setEstado({ data: null, error: e.message, loading: false }),
    )
    return () => {
      vigente = false
    }
  }, [load, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...estado, reload }
}
