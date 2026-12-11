import { ChevronRight, Plus } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import type { Barbero, Servicio } from '@/domain/models'
import { useAuth } from '@/features/auth/AuthContext'
import { useAsync } from '@/shared/hooks/useAsync'
import { cn } from '@/shared/lib/cn'
import { moneda } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { Cargando, ErrorCarga } from '@/shared/ui/Estados'
import { Titulo } from '@/shared/ui/Titulo'
import { BarberoModal, ServicioModal } from './EditarModales'
import { FormularioPago } from './FormularioPago'

const PESTANAS = ['Servicios', 'Barberos', 'Cobros'] as const

const SERVICIO_NUEVO: Servicio = { id: '', nombre: '', descripcion: '', precio: 0, duracionMin: 30 }
const BARBERO_NUEVO: Barbero = { id: '', nombre: '', especialidad: '' }

export function MiBarberiaPage() {
  const { sesion } = useAuth()
  const slug = sesion?.barberiaSlug ?? ''
  const { catalogo, gestion } = useServices()
  const [pestana, setPestana] = useState<(typeof PESTANAS)[number]>('Servicios')
  const [servicio, setServicio] = useState<Servicio | null>(null)
  const [barbero, setBarbero] = useState<Barbero | null>(null)
  const cargar = useCallback(
    () => Promise.all([catalogo.listarServicios(slug), catalogo.listarBarberos(slug), catalogo.obtenerConfigPago(slug)]),
    [catalogo, slug],
  )
  const { data, loading, error, reload } = useAsync(cargar)

  if (sesion?.rol !== 'ADMIN') return <Navigate to="/panel" replace />
  if (loading) return <Cargando />
  if (!data) return <ErrorCarga mensaje={error ?? 'Error'} onRetry={reload} />
  const [servicios, barberos, pago] = data

  function cerrar() {
    setServicio(null)
    setBarbero(null)
  }
  const hecho = async (accion: Promise<void>) => {
    await accion
    cerrar()
    reload()
  }

  return (
    <div className="max-w-3xl">
      <Titulo detalle="Los cambios se aplican a las próximas reservas. Las citas ya tomadas no cambian.">Mi local</Titulo>

      <div className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-borde/60 p-1">
        {PESTANAS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={p === pestana}
            onClick={() => setPestana(p)}
            className={cn('min-h-11 cursor-pointer rounded-lg text-sm font-bold', p === pestana ? 'bg-tarjeta text-marca-oscura' : 'text-suave')}
          >
            {p}
          </button>
        ))}
      </div>

      {pestana === 'Servicios' && <Seccion titulo="Servicios y precios" agregar="Agregar servicio" onAgregar={() => setServicio(SERVICIO_NUEVO)}>
        {servicios.map((s) => (
          <Fila key={s.id} titulo={s.nombre} detalle={`${moneda(s.precio)} · ${s.duracionMin} min`} onEditar={() => setServicio(s)} />
        ))}
      </Seccion>}

      {pestana === 'Barberos' && <Seccion titulo="Barberos" agregar="Agregar barbero" onAgregar={() => setBarbero(BARBERO_NUEVO)}>
        {barberos.map((b) => (
          <Fila key={b.id} titulo={b.nombre} detalle={b.especialidad} onEditar={() => setBarbero(b)} />
        ))}
      </Seccion>}

      {pestana === 'Cobros' && <section>
        <h2 className="mb-3 text-lg font-extrabold">Cobro del adelanto</h2>
        <FormularioPago inicial={pago} onGuardar={(c) => gestion.guardarConfigPago(c).then(reload)} />
      </section>}

      {servicio && (
        <ServicioModal
          inicial={servicio}
          puedeEliminar={servicios.length > 1}
          onCerrar={cerrar}
          onGuardar={(s) => hecho(gestion.guardarServicio(s))}
          onEliminar={() => hecho(gestion.eliminarServicio(servicio.id))}
        />
      )}
      {barbero && (
        <BarberoModal
          inicial={barbero}
          puedeEliminar={barberos.length > 1}
          onCerrar={cerrar}
          onGuardar={(b) => hecho(gestion.guardarBarbero(b))}
          onEliminar={() => hecho(gestion.eliminarBarbero(barbero.id))}
        />
      )}
    </div>
  )
}

function Seccion({ titulo, agregar, onAgregar, children }: { titulo: string; agregar: string; onAgregar: () => void; children: ReactNode }) {
  return (
    <section className="mb-10">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">{titulo}</h2>
        <Button variant="ghost" size="sm" onClick={onAgregar}>
          <Plus className="size-4" aria-hidden /> {agregar}
        </Button>
      </div>
      <ul className="tarjeta divide-y divide-borde">{children}</ul>
    </section>
  )
}

function Fila({ titulo, detalle, onEditar }: { titulo: string; detalle: string; onEditar: () => void }) {
  return (
    <li>
      <button type="button" aria-label={`Editar ${titulo}`} onClick={onEditar} className="flex min-h-16 w-full cursor-pointer items-center gap-4 px-4 py-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block font-bold wrap-break-word">{titulo}</span>
          <span className="block text-sm text-suave">{detalle}</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-suave" aria-hidden />
      </button>
    </li>
  )
}
