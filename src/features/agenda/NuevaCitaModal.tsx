import { useCallback, useState, type FormEvent } from 'react'
import { useServices } from '@/app/ServicesContext'
import { validarCliente, type ErroresCliente } from '@/domain/rules/validacion'
import { useAuth } from '@/features/auth/AuthContext'
import { useEnvio } from '@/features/auth/useEnvio'
import { useAsync } from '@/shared/hooks/useAsync'
import { aIso, moneda } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { Cargando, ErrorCarga, MensajeError } from '@/shared/ui/Estados'
import { Modal } from '@/shared/ui/Modal'
import { SelectField, TextField } from '@/shared/ui/TextField'

interface Props {
  fechaInicial: string
  onCerrar: () => void
  onCreada: (fecha: string) => void
}

/** Para apuntar a quien llama o llega al local: queda confirmada, sin adelanto. */
export function NuevaCitaModal({ fechaInicial, onCerrar, onCreada }: Props) {
  const slug = useAuth().sesion?.barberiaSlug ?? ''
  const { agenda, catalogo, disponibilidad } = useServices()
  const [servicioId, setServicioId] = useState('')
  const [barberoId, setBarberoId] = useState('')
  const [fecha, setFecha] = useState(fechaInicial)
  const [hora, setHora] = useState('')
  const [cliente, setCliente] = useState('')
  const [celular, setCelular] = useState('')
  const [errores, setErrores] = useState<ErroresCliente>({})
  const { error, enviando, enviar } = useEnvio()

  const cargar = useCallback(
    () => Promise.all([catalogo.listarServicios(slug), catalogo.listarBarberos(slug)]),
    [catalogo, slug],
  )
  const datos = useAsync(cargar)

  const cargarTurnos = useCallback(
    () => (servicioId ? disponibilidad.listarTurnos(slug, fecha, servicioId, barberoId || null) : Promise.resolve([])),
    [disponibilidad, slug, fecha, servicioId, barberoId],
  )
  const turnos = useAsync(cargarTurnos)
  const horas = turnos.data?.map((t) => t.hora) ?? []
  const horaValida = horas.includes(hora) ? hora : (horas[0] ?? '')

  function guardar(e: FormEvent) {
    e.preventDefault()
    const nuevos = validarCliente({ cliente, celular })
    if (!celular.trim()) delete nuevos.celular // aquí el celular es opcional
    setErrores(nuevos)
    if (Object.keys(nuevos).length) return
    enviar(async () => {
      await agenda.crearManual({
        barberiaSlug: slug, servicioId, barberoId: barberoId || null, fecha, hora: horaValida, cliente, celular,
      })
      onCreada(fecha)
    })
  }

  return (
    <Modal titulo="Nueva cita" onCerrar={onCerrar}>
      {datos.loading ? (
        <Cargando />
      ) : !datos.data ? (
        <ErrorCarga mensaje={datos.error ?? 'Error'} onRetry={datos.reload} />
      ) : (
        <form onSubmit={guardar} noValidate className="space-y-4">
          <SelectField label="Servicio" value={servicioId} onChange={(e) => setServicioId(e.target.value)}>
            <option value="">Elige un servicio</option>
            {datos.data[0].map((s) => <option key={s.id} value={s.id}>{s.nombre} ({moneda(s.precio)}, {s.duracionMin} min)</option>)}
          </SelectField>
          <SelectField label="Barbero" value={barberoId} onChange={(e) => setBarberoId(e.target.value)}>
            <option value="">Cualquiera</option>
            {datos.data[1].map((b) => <option key={b.id} value={b.id}>{b.nombre}</option>)}
          </SelectField>
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Día" type="date" min={aIso(new Date())} value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} />
            <SelectField label="Hora" value={horaValida} disabled={!horas.length} error={turnos.error ?? undefined} onChange={(e) => setHora(e.target.value)}>
              {!horas.length && <option value="">{!servicioId ? 'Elige servicio' : turnos.loading ? 'Buscando…' : 'Sin horas'}</option>}
              {horas.map((h) => <option key={h}>{h}</option>)}
            </SelectField>
          </div>
          <TextField label="Cliente" maxLength={60} value={cliente} error={errores.cliente && 'Escribe el nombre del cliente.'} onChange={(e) => setCliente(e.target.value)} />
          <TextField label="Celular (opcional)" type="tel" maxLength={11} value={celular} error={errores.celular} onChange={(e) => setCelular(e.target.value)} />
          <MensajeError>{error}</MensajeError>
          <Button type="submit" className="w-full" disabled={!servicioId || !horaValida || turnos.loading || enviando}>
            {enviando ? 'Guardando…' : 'Guardar cita'}
          </Button>
        </form>
      )}
    </Modal>
  )
}
