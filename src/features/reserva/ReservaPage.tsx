import { CalendarDays, Scissors, UserRound } from 'lucide-react'
import { useCallback, useMemo } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { HORARIO } from '@/domain/rules/horario'
import { calcularAdelanto } from '@/domain/rules/pago'
import type { DatosCliente } from '@/domain/rules/validacion'
import { useAuth } from '@/features/auth/AuthContext'
import { useAsync } from '@/shared/hooks/useAsync'
import { fechaLarga, moneda, proximosDias } from '@/shared/lib/format'
import { Cargando, ErrorCarga, MensajeError } from '@/shared/ui/Estados'
import { DatosClienteForm } from './components/DatosClienteForm'
import { Progreso } from './components/Progreso'
import { SelectorBarbero } from './components/SelectorBarbero'
import { SelectorFecha } from './components/SelectorFecha'
import { SelectorHora } from './components/SelectorHora'
import { SelectorServicio } from './components/SelectorServicio'
import { useCrearCita } from './hooks/useCrearCita'
import { useReservaForm } from './hooks/useReservaForm'

const PASOS = ['¿Qué te vas a hacer?', '¿Con quién?', '¿Cuándo vienes?', 'Revisa y confirma']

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
  // El paso va en la dirección para que el botón "atrás" del celular retroceda un paso.
  const [params, setParams] = useSearchParams()

  const cargarCatalogo = useCallback(async () => {
    const barberia = await catalogo.obtenerBarberia(slug)
    if (!barberia) throw new Error('No encontramos esa barbería.')
    return Promise.all([
      catalogo.listarServicios(slug),
      catalogo.listarBarberos(slug),
      catalogo.obtenerConfigPago(slug),
      barberia,
    ])
  }, [catalogo, slug])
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

  const [servicios, barberos, pago, barberia] = datos.data
  const servicio = servicios.find((s) => s.id === sel.servicioId)
  const barbero = barberos.find((b) => b.id === sel.barberoId)

  const maximo = !servicio ? 1 : !sel.hora ? 3 : 4
  const paso = Math.min(Math.max(Math.trunc(Number(params.get('paso'))) || 1, 1), maximo)
  const siguienteDia = dias[dias.indexOf(sel.fecha) + 1]

  function ir(n: number) {
    setParams({ paso: String(n) })
    window.scrollTo(0, 0)
  }

  async function confirmar(cliente: DatosCliente) {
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
      navigate(`/pago/${creada.codigo}`, { replace: true })
    } else {
      // La hora pudo ocuparse: al quitarla se vuelve al paso 3.
      dispatch({ type: 'hora', hora: null })
      turnos.reload()
    }
  }

  const elegido = [
    { paso: 1, icono: Scissors, texto: servicio && `${servicio.nombre}, ${moneda(servicio.precio)}` },
    { paso: 2, icono: UserRound, texto: barbero?.nombre ?? 'Cualquier barbero' },
    { paso: 3, icono: CalendarDays, texto: sel.hora && `${fechaLarga(sel.fecha)}, ${sel.hora}` },
  ].filter((e) => e.paso < paso)

  return (
    <div className="mx-auto max-w-2xl">
      <p className="font-bold text-marca">{barberia.nombre}</p>
      <Progreso pasos={PASOS} actual={paso} onVolver={() => ir(paso - 1)} />

      <h1 className="mb-5 text-3xl font-extrabold tracking-tight">{PASOS[paso - 1]}</h1>

      {elegido.length > 0 && (
        <ul className="tarjeta mb-6 divide-y divide-borde">
          {elegido.map(({ paso: n, icono: Icono, texto }) => (
            <li key={n} className="flex items-center gap-3 px-4 py-1">
              <Icono className="size-5 shrink-0 text-marca" aria-hidden />
              <span className="block min-w-0 flex-1 font-semibold first-letter:uppercase">{texto}</span>
              <button type="button" onClick={() => ir(n)} className="min-h-11 cursor-pointer text-sm font-bold text-marca">
                Cambiar<span className="sr-only"> {texto}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <div className="mb-5"><MensajeError>{error}</MensajeError></div>}

      {paso === 1 && (
        <SelectorServicio
          servicios={servicios}
          value={sel.servicioId}
          onChange={(id) => {
            dispatch({ type: 'servicio', id })
            ir(2)
          }}
        />
      )}

      {paso === 2 && (
        <SelectorBarbero
          barberos={barberos}
          value={sel.barberoId}
          onChange={(id) => {
            dispatch({ type: 'barbero', id })
            ir(3)
          }}
        />
      )}

      {paso === 3 && (
        <div className="space-y-5">
          <SelectorFecha dias={dias} value={sel.fecha} onChange={(fecha) => dispatch({ type: 'fecha', fecha })} />
          {turnos.loading ? (
            <Cargando />
          ) : turnos.error ? (
            <ErrorCarga mensaje={turnos.error} onRetry={turnos.reload} />
          ) : (
            <SelectorHora
              turnos={turnos.data ?? []}
              value={sel.hora}
              onSiguienteDia={siguienteDia ? () => dispatch({ type: 'fecha', fecha: siguienteDia }) : undefined}
              onChange={(hora) => {
                dispatch({ type: 'hora', hora })
                ir(4)
              }}
            />
          )}
        </div>
      )}

      {paso === 4 && servicio && (
        <>
          <p className="mb-5 rounded-xl bg-marca-suave px-4 py-3 text-sm text-marca-oscura">
            Para separar tu hora pagas <strong>{moneda(calcularAdelanto(servicio.precio, pago.porcentajeAdelanto))} por Yape</strong>.
            El resto lo pagas en el local.
          </p>
          <DatosClienteForm
            inicial={sesion?.rol === 'CLIENTE' ? { cliente: sesion.nombre, celular: sesion.celular ?? '' } : undefined}
            enviando={enviando}
            onSubmit={confirmar}
          />
        </>
      )}
    </div>
  )
}
