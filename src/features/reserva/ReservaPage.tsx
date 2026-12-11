import { useCallback, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { useAuth } from '@/features/auth/AuthContext'
import { HORARIO } from '@/domain/rules/horario'
import { useAsync } from '@/shared/hooks/useAsync'
import { proximosDias } from '@/shared/lib/format'
import { Cargando, ErrorCarga } from '@/shared/ui/Estados'
import { DatosClienteForm } from './components/DatosClienteForm'
import { Hero } from './components/Hero'
import { Paso } from './components/Paso'
import { ResumenCita } from './components/ResumenCita'
import { SelectorBarbero } from './components/SelectorBarbero'
import { SelectorFecha } from './components/SelectorFecha'
import { SelectorHora } from './components/SelectorHora'
import { SelectorServicio } from './components/SelectorServicio'
import { useCrearCita } from './hooks/useCrearCita'
import { useReservaForm } from './hooks/useReservaForm'

export function ReservaPage() {
  const { slug = '' } = useParams()
  // La key reinicia la selección al cambiar de barbería.
  return <Reserva key={slug} slug={slug} />
}

function Reserva({ slug }: { slug: string }) {
  const { sesion } = useAuth()
  const { catalogo, disponibilidad } = useServices()
  const dias = useMemo(() => proximosDias(14, HORARIO.diaCerrado), [])
  const [sel, dispatch] = useReservaForm(dias[0])
  const { error, enviando, crear } = useCrearCita()
  const navigate = useNavigate()

  const cargarCatalogo = useCallback(
    async () => {
      const barberia = await catalogo.obtenerBarberia(slug)
      if (!barberia) throw new Error('No encontramos esa barbería.')
      return Promise.all([catalogo.listarServicios(slug), catalogo.listarBarberos(slug), barberia])
    },
    [catalogo, slug],
  )
  const datos = useAsync(cargarCatalogo)

  const cargarTurnos = useCallback(
    () =>
      sel.servicioId
        ? disponibilidad.listarTurnos(slug, sel.fecha, sel.servicioId, sel.barberoId)
        : Promise.resolve([]),
    [disponibilidad, slug, sel.fecha, sel.servicioId, sel.barberoId],
  )
  const turnos = useAsync(cargarTurnos)

  if (datos.loading) return <Cargando />
  if (!datos.data) return <ErrorCarga mensaje={datos.error ?? 'Error'} onRetry={datos.reload} />

  const [servicios, barberos, barberia] = datos.data
  const servicio = servicios.find((s) => s.id === sel.servicioId)
  const barbero = barberos.find((b) => b.id === sel.barberoId)

  return (
    <>
      <Hero nombre={barberia.nombre} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="min-w-0 space-y-10">
          <Paso numero={1} titulo="Elige tu servicio">
            <SelectorServicio servicios={servicios} value={sel.servicioId} onChange={(id) => dispatch({ type: 'servicio', id })} />
          </Paso>
          <Paso numero={2} titulo="¿Con quién?">
            <SelectorBarbero barberos={barberos} value={sel.barberoId} onChange={(id) => dispatch({ type: 'barbero', id })} />
          </Paso>
          <Paso numero={3} titulo="Elige el día">
            <SelectorFecha dias={dias} value={sel.fecha} onChange={(fecha) => dispatch({ type: 'fecha', fecha })} />
          </Paso>
          <Paso numero={4} titulo="Elige la hora">
            {!servicio ? (
              <p className="text-niebla">Primero elige un servicio, así vemos cuánto tiempo necesitas.</p>
            ) : turnos.loading ? (
              <Cargando />
            ) : turnos.error ? (
              <ErrorCarga mensaje={turnos.error} onRetry={turnos.reload} />
            ) : (
              <SelectorHora turnos={turnos.data ?? []} value={sel.hora} onChange={(hora) => dispatch({ type: 'hora', hora })} />
            )}
          </Paso>
        </div>

        <ResumenCita
          servicio={servicio?.nombre}
          barbero={barbero?.nombre ?? 'Cualquiera'}
          fecha={sel.fecha}
          hora={sel.hora}
          precio={servicio?.precio}
        >
          <DatosClienteForm
            inicial={sesion?.rol === 'CLIENTE' ? { cliente: sesion.nombre, celular: sesion.celular ?? '' } : undefined}
            puedeEnviar={!!servicio && !!sel.hora}
            enviando={enviando}
            onSubmit={async (cliente) => {
              const creada = await crear({
                ...cliente,
                barberiaSlug: slug,
                servicioId: sel.servicioId!,
                barberoId: sel.barberoId,
                fecha: sel.fecha,
                hora: sel.hora!,
              })
              if (creada) {
                window.scrollTo(0, 0)
                navigate(`/pago/${creada.codigo}`)
              } else {
                dispatch({ type: 'hora', hora: null })
                turnos.reload()
              }
            }}
          />
          {error && <p role="alert" className="mt-3 text-sm text-cuero">{error}</p>}
        </ResumenCita>
      </div>
    </>
  )
}
