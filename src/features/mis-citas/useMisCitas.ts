import { useCallback } from 'react'
import { useServices } from '@/app/ServicesContext'
import type { Cita } from '@/domain/models'
import { useAuth } from '@/features/auth/AuthContext'
import { useAsync } from '@/shared/hooks/useAsync'

export function useMisCitas() {
  const { citas, misCodigos } = useServices()
  const esCliente = useAuth().sesion?.rol === 'CLIENTE'
  const cargar = useCallback(async () => {
    const encontradas = await Promise.all(misCodigos.listar().map((c) => citas.buscarPorCodigo(c)))
    // Las de la cuenta más las hechas sin sesión en este equipo, sin repetir.
    const deLaCuenta = esCliente ? await citas.listarMias() : []
    const todas = [...deLaCuenta, ...encontradas.filter((c): c is Cita => c !== null)]
    return [...new Map(todas.map((c) => [c.codigo, c])).values()]
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
  }, [citas, misCodigos, esCliente])
  const estado = useAsync(cargar)

  async function anular(codigo: string) {
    await citas.anular(codigo)
    estado.reload()
  }

  return { ...estado, anular }
}
