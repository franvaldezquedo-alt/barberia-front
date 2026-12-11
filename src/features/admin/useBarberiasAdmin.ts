import { useCallback } from 'react'
import { useServices } from '@/app/ServicesContext'
import { useAsync } from '@/shared/hooks/useAsync'

export function useBarberiasAdmin() {
  const { plataforma } = useServices()
  const cargar = useCallback(() => plataforma.listarBarberias(), [plataforma])
  return useAsync(cargar)
}
