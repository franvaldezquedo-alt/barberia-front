import { CalendarPlus, ChevronRight, MessageCircle, Wallet } from 'lucide-react'
import { useCallback, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { cobrado, previsto, serviciosMasPedidos, sumar } from '@/domain/rules/negocio'
import { useAuth } from '@/features/auth/AuthContext'
import { useAlVolver } from '@/shared/hooks/useAlVolver'
import { useAsync } from '@/shared/hooks/useAsync'
import { aIso, fechaLarga, moneda, sumarDias } from '@/shared/lib/format'
import { enlaceCompartir, enlaceReservas } from '@/shared/lib/whatsapp'
import { BotonCopiar } from '@/shared/ui/BotonCopiar'
import { claseBoton } from '@/shared/ui/Button'
import { Cargando, ErrorCarga, Vacio } from '@/shared/ui/Estados'
import { Titulo } from '@/shared/ui/Titulo'
import { CitaPersonal } from './CitaPersonal'
import { GraficoSemana } from './GraficoSemana'
import { usePanel } from './PanelLayout'

export function InicioPage() {
  const { agenda } = useServices()
  const { sesion } = useAuth()
  const { barberia, pagos } = usePanel()
  const hoy = aIso(new Date())
  const cargar = useCallback(() => agenda.listarEntre(sumarDias(hoy, -29), hoy), [agenda, hoy])
  const { data, loading, error, reload } = useAsync(cargar)
  useAlVolver(reload)

  if (loading) return <Cargando />
  if (!data) return <ErrorCarga mensaje={error ?? 'Error'} onRetry={reload} />

  const deHoy = data.filter((c) => c.fecha === hoy)
  const [siguiente, ...despues] = deHoy.filter((c) => c.estado === 'CONFIRMADA')
  const porRevisar = pagos.data?.filter((c) => c.estado === 'EN_REVISION').length ?? 0
  const semana = Array.from({ length: 7 }, (_, i) => {
    const fecha = sumarDias(hoy, i - 6)
    return { fecha, total: sumar(data.filter((c) => c.fecha === fecha), cobrado) }
  })
  const masPedidos = serviciosMasPedidos(data)

  return (
    <>
      <Titulo
        detalle={fechaLarga(hoy).replace(/^./, (l) => l.toUpperCase())}
        accion={
          <Link to="/agenda?nueva=1" className={claseBoton({}, 'hidden! md:inline-flex!')}>
            <CalendarPlus className="size-5" aria-hidden /> Nueva cita
          </Link>
        }
      >
        Hola, {sesion?.nombre}
      </Titulo>

      {porRevisar > 0 && (
        <Link to="/pagos" className="mb-4 flex min-h-14 items-center gap-3 rounded-2xl bg-ambar-suave px-4 py-3 font-bold text-ambar">
          <Wallet className="size-6 shrink-0" aria-hidden />
          <span className="flex-1">{porRevisar === 1 ? 'Tienes 1 pago por revisar' : `Tienes ${porRevisar} pagos por revisar`}</span>
          <ChevronRight className="size-5 shrink-0" aria-hidden />
        </Link>
      )}

      <dl className="tarjeta mb-6 grid grid-cols-3 divide-x divide-borde py-3 text-center sm:py-4">
        <Dato nombre="Por atender" valor={siguiente ? despues.length + 1 : 0} />
        <Dato nombre="Cobrado" valor={moneda(sumar(deHoy, cobrado))} />
        <Dato nombre="Esperado" valor={moneda(sumar(deHoy, previsto))} />
      </dl>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-lg font-extrabold">Siguiente cita</h2>
            {siguiente ? (
              <ul><CitaPersonal key={siguiente.codigo} cita={siguiente} onCambio={reload} destacada /></ul>
            ) : (
              <Vacio>No te quedan citas por atender hoy.</Vacio>
            )}
          </section>
          {despues.length > 0 && (
            <section>
              <div className="mb-1 flex min-h-11 items-center justify-between">
                <h2 className="text-lg font-extrabold">Después</h2>
                <Link to="/agenda" className="flex min-h-11 items-center text-sm font-bold text-marca">Ver agenda</Link>
              </div>
              <ul className="space-y-3">
                {despues.map((c) => <CitaPersonal key={c.codigo} cita={c} onCambio={reload} />)}
              </ul>
            </section>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Tarjeta titulo="Cobrado en los últimos 7 días (S/)">
            <GraficoSemana dias={semana} />
          </Tarjeta>
          <Tarjeta titulo="Lo más pedido (30 días)">
            {masPedidos.length ? (
              <ol className="space-y-2">
                {masPedidos.map((s) => (
                  <li key={s.nombre} className="flex justify-between gap-4">
                    <span>{s.nombre}</span>
                    <strong className="tabular-nums">{s.total}</strong>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-suave">Aparecerá con tus primeras citas.</p>
            )}
          </Tarjeta>
          <Tarjeta titulo="Tu enlace para reservas">
            {barberia.data?.slug ? (
              <EnlaceReservas enlace={enlaceReservas(barberia.data.slug)} />
            ) : (
              <p className="text-sm text-suave">
                {barberia.error ?? (barberia.loading ? 'Cargando…' : 'Aparecerá cuando tu barbería esté configurada.')}
              </p>
            )}
          </Tarjeta>
        </div>
      </div>
    </>
  )
}

function EnlaceReservas({ enlace }: { enlace: string }) {
  return (
    <>
      <p className="mb-4 text-sm break-all text-suave select-all">{enlace}</p>
      <div className="grid grid-cols-2 gap-2">
        <BotonCopiar texto={enlace} etiqueta="Copiar" />
        <a href={enlaceCompartir(`Reserva tu cita aquí: ${enlace}`)} target="_blank" rel="noreferrer" className={claseBoton({ variant: 'whatsapp', size: 'sm' })}>
          <MessageCircle className="size-4" aria-hidden /> Compartir
        </a>
      </div>
    </>
  )
}

function Dato({ nombre, valor }: { nombre: string; valor: ReactNode }) {
  return (
    <div className="flex flex-col-reverse px-1">
      <dt className="text-xs font-bold text-suave sm:text-sm">{nombre}</dt>
      <dd className="text-xl font-extrabold sm:text-3xl">{valor}</dd>
    </div>
  )
}

function Tarjeta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="tarjeta p-5">
      <h2 className="mb-4 font-extrabold">{titulo}</h2>
      {children}
    </section>
  )
}
