import { MessageCircle } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useServices } from '@/app/ServicesContext'
import { agruparClientes } from '@/domain/rules/negocio'
import { useAsync } from '@/shared/hooks/useAsync'
import { aIso, fecha, moneda, sumarDias } from '@/shared/lib/format'
import { enlaceChat } from '@/shared/lib/whatsapp'
import { claseBoton } from '@/shared/ui/Button'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { TextField } from '@/shared/ui/TextField'
import { Titulo } from '@/shared/ui/Titulo'

export function ClientesPage() {
  const { agenda } = useServices()
  const [busqueda, setBusqueda] = useState('')
  const hoy = aIso(new Date())
  const cargar = useCallback(
    async () => agruparClientes(await agenda.listarEntre(sumarDias(hoy, -365), sumarDias(hoy, 60))),
    [agenda, hoy],
  )
  const { data, loading, error, reload } = useAsync(cargar)
  const texto = busqueda.trim().toLowerCase()
  const visibles = data?.filter((c) => c.nombre.toLowerCase().includes(texto) || (texto && c.celular.includes(texto.replace(/\s/g, '')))) ?? []

  return (
    <div className="max-w-3xl">
      <Titulo detalle="Quiénes te visitan más y cuándo vinieron por última vez.">Clientes</Titulo>
      <div className="mb-5">
        <TextField label="Buscar" type="search" placeholder="Nombre o celular" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>
      {loading ? (
        <Cargando />
      ) : error ? (
        <ErrorCarga mensaje={error} onRetry={reload} />
      ) : !visibles.length ? (
        <Vacio>{texto ? 'Nadie coincide con esa búsqueda.' : 'Tus clientes aparecerán con sus primeras citas.'}</Vacio>
      ) : (
        <ul className="tarjeta divide-y divide-borde">
          {visibles.map((c) => (
            <li key={c.clave} className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-bold wrap-break-word">{c.nombre}</p>
                <p className="text-sm text-suave">
                  {[
                    c.ultima ? `Vino el ${fecha(c.ultima, { day: 'numeric', month: 'short' })}` : 'Aún no viene',
                    c.celular,
                    c.faltas > 0 && (c.faltas === 1 ? 'faltó 1 vez' : `faltó ${c.faltas} veces`),
                  ].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="text-right whitespace-nowrap">
                <p className="font-bold">{c.visitas} {c.visitas === 1 ? 'visita' : 'visitas'}</p>
                <p className="text-sm text-suave">{moneda(c.gastado)}</p>
              </div>
              {c.celular && (
                <a href={enlaceChat(`51${c.celular}`, `Hola ${c.nombre}, `)} target="_blank" rel="noreferrer" aria-label={`Escribir a ${c.nombre} por WhatsApp`} className={claseBoton({ variant: 'ghost', size: 'sm' })}>
                  <MessageCircle className="size-5" aria-hidden />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
