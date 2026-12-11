import { useState } from 'react'
import { useServices } from '@/app/ServicesContext'
import type { NuevaCita } from '@/domain/models'

export function useCrearCita() {
  const { citas, misCodigos } = useServices()
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function crear(nueva: NuevaCita) {
    setEnviando(true)
    setError(null)
    try {
      const creada = await citas.crear(nueva)
      misCodigos.agregar(creada.codigo)
      return creada
    } catch (e) {
      setError((e as Error).message)
      return null
    } finally {
      setEnviando(false)
    }
  }

  return { error, enviando, crear }
}
