import { useState, type FormEvent, type ReactNode } from 'react'
import type { Barbero, Servicio } from '@/domain/models'
import { validarServicio, type Errores } from '@/domain/rules/validacion'
import { useEnvio } from '@/features/auth/useEnvio'
import { BotonConfirmar } from '@/shared/ui/BotonConfirmar'
import { Button } from '@/shared/ui/Button'
import { MensajeError } from '@/shared/ui/Estados'
import { Modal } from '@/shared/ui/Modal'
import { TextField } from '@/shared/ui/TextField'

interface Props<T> {
  inicial: T
  puedeEliminar: boolean
  onCerrar: () => void
  onGuardar: (valor: T) => Promise<void>
  onEliminar: () => Promise<void>
}

export function ServicioModal({ inicial, onGuardar, ...resto }: Props<Servicio>) {
  const [nombre, setNombre] = useState(inicial.nombre)
  const [descripcion, setDescripcion] = useState(inicial.descripcion)
  const [precio, setPrecio] = useState(inicial.precio ? String(inicial.precio) : '')
  const [duracion, setDuracion] = useState(String(inicial.duracionMin))
  const servicio = { id: inicial.id, nombre: nombre.trim(), descripcion: descripcion.trim(), precio: Number(precio), duracionMin: Number(duracion) }
  const [errores, setErrores] = useState<Errores>({})

  return (
    <ModalEdicion
      {...resto}
      titulo={inicial.id ? 'Editar servicio' : 'Nuevo servicio'}
      esNuevo={!inicial.id}
      onGuardar={async () => {
        const nuevos = validarServicio(servicio)
        setErrores(nuevos)
        if (!Object.keys(nuevos).length) await onGuardar(servicio)
      }}
    >
      <TextField label="Nombre" maxLength={60} value={nombre} error={errores.nombre} onChange={(e) => setNombre(e.target.value)} />
      <TextField label="Descripción (opcional)" maxLength={100} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Precio (S/)" type="number" min={1} value={precio} error={errores.precio} onChange={(e) => setPrecio(e.target.value)} />
        <TextField label="Duración (min)" type="number" min={10} step={5} value={duracion} error={errores.duracionMin} onChange={(e) => setDuracion(e.target.value)} />
      </div>
    </ModalEdicion>
  )
}

export function BarberoModal({ inicial, onGuardar, ...resto }: Props<Barbero>) {
  const [nombre, setNombre] = useState(inicial.nombre)
  const [especialidad, setEspecialidad] = useState(inicial.especialidad)
  const [error, setError] = useState<string>()

  return (
    <ModalEdicion
      {...resto}
      titulo={inicial.id ? 'Editar barbero' : 'Nuevo barbero'}
      esNuevo={!inicial.id}
      onGuardar={async () => {
        if (nombre.trim().length < 2) return setError('Escribe el nombre del barbero.')
        await onGuardar({ id: inicial.id, nombre: nombre.trim(), especialidad: especialidad.trim() || 'Barbero' })
      }}
    >
      <TextField label="Nombre" maxLength={40} value={nombre} error={error} onChange={(e) => setNombre(e.target.value)} />
      <TextField label="Especialidad (opcional)" maxLength={40} placeholder="Degradados" value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} />
    </ModalEdicion>
  )
}

interface ModalEdicionProps {
  titulo: string
  esNuevo: boolean
  puedeEliminar: boolean
  onCerrar: () => void
  onGuardar: () => Promise<void>
  onEliminar: () => Promise<void>
  children: ReactNode
}

function ModalEdicion({ titulo, esNuevo, puedeEliminar, onCerrar, onGuardar, onEliminar, children }: ModalEdicionProps) {
  const { error, enviando, enviar } = useEnvio()
  return (
    <Modal titulo={titulo} onCerrar={onCerrar}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          enviar(onGuardar)
        }}
      >
        {children}
        <MensajeError>{error}</MensajeError>
        <div className="flex flex-wrap justify-between gap-2 pt-2">
          {!esNuevo && puedeEliminar && <BotonConfirmar variant="peligro" texto="Eliminar" confirmacion="Sí, eliminar" onConfirm={onEliminar} />}
          <Button type="submit" className="ml-auto flex-1" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</Button>
        </div>
      </form>
    </Modal>
  )
}
