import { CalendarPlus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { previsto, sumar } from '@/domain/rules/negocio'
import { CitaPersonal } from '@/features/panel/CitaPersonal'
import { usePanel } from '@/features/panel/PanelLayout'
import { useAlVolver } from '@/shared/hooks/useAlVolver'
import { useAsync } from '@/shared/hooks/useAsync'
import { aIso, fechaLarga, moneda, sumarDias } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { OptionCard } from '@/shared/ui/OptionCard'
import { NuevaCitaModal } from './NuevaCitaModal'
import { lunesDe, SelectorSemana } from './SelectorSemana'

export function AgendaPage() {
  const { agenda } = useServices()
  const { avisar } = usePanel()
  const hoy = aIso(new Date())
  const [params, setParams] = useSearchParams()
  const [fecha, setFecha] = useState(hoy)
  const [barberoId, setBarberoId] = useState<string | null>(null)
  // Se carga la semana entera: cambiar de día es inmediato.
  const lunes = lunesDe(fecha)
  const cargar = useCallback(() => agenda.listarEntre(lunes, sumarDias(lunes, 6)), [agenda, lunes])
  const { data, loading, error, reload } = useAsync(cargar)
  useAlVolver(reload)

  const creando = params.has('nueva')
  const delDia = data?.filter((c) => c.fecha === fecha) ?? []
  const barberos = [...new Map(delDia.map((c) => [c.barbero.id, c.barbero])).values()]
  // Si el barbero elegido no trabaja ese día, se muestran todos.
  const filtro = barberos.some((b) => b.id === barberoId) ? barberoId : null
  const citas = delDia.filter((c) => !filtro || c.barbero.id === filtro)
  const abrirNueva = () => setParams({ nueva: '1' })

  return (
    <div className="max-w-3xl">
      <SelectorSemana fecha={fecha} citas={data ?? []} onChange={setFecha} />

      <div className="mb-4 flex items-center justify-between gap-4">
        <div aria-live="polite">
          <h1 className="text-xl font-extrabold first-letter:uppercase">{fechaLarga(fecha)}</h1>
          {data && (
            <p className="text-sm text-suave">
              {citas.length} {citas.length === 1 ? 'cita' : 'citas'} · {moneda(sumar(citas, previsto))} esperados
            </p>
          )}
        </div>
        <Button className="hidden! md:inline-flex!" onClick={abrirNueva}>
          <CalendarPlus className="size-5" aria-hidden /> Nueva cita
        </Button>
      </div>

      {barberos.length > 1 && (
        <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto p-0.5 px-4 [scrollbar-width:none] sm:mx-0 sm:px-0.5">
          {[{ id: null, nombre: 'Todos' }, ...barberos].map((b) => (
            <OptionCard key={b.id ?? 'todos'} selected={b.id === filtro} onClick={() => setBarberoId(b.id)} className="min-h-11 shrink-0 rounded-xl px-4 text-sm font-bold">
              {b.nombre}
            </OptionCard>
          ))}
        </div>
      )}

      {loading ? (
        <Cargando />
      ) : error ? (
        <ErrorCarga mensaje={error} onRetry={reload} />
      ) : !citas.length ? (
        <Vacio>
          <p>No hay citas para este día.</p>
          {fecha >= hoy && <Button variant="ghost" size="sm" className="mt-4" onClick={abrirNueva}>Apuntar una cita</Button>}
        </Vacio>
      ) : (
        <ul className="space-y-3">
          {citas.map((c) => <CitaPersonal key={c.codigo} cita={c} onCambio={reload} />)}
        </ul>
      )}

      {creando && (
        <NuevaCitaModal
          fechaInicial={fecha < hoy ? hoy : fecha}
          onCerrar={() => setParams({}, { replace: true })}
          onCreada={(nueva) => {
            setParams({}, { replace: true })
            setFecha(nueva)
            reload()
            avisar({ texto: 'Cita guardada' })
          }}
        />
      )}
    </div>
  )
}
