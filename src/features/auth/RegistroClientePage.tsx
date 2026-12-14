import { CalendarCheck, History, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import type { RegistroCliente } from '@/domain/models'
import { validarRegistroCliente, type Errores } from '@/domain/rules/validacion'
import { TextField } from '@/shared/ui/TextField'
import { useAuth } from './AuthContext'
import { FormularioCuenta } from './FormularioCuenta'
import { destinoTrasIngresar, rutaSegura } from './navegacion'
import { useEnvio } from '@/shared/hooks/useEnvio'

const VENTAJAS = [
  { icono: History, texto: 'Tu historial de citas, desde cualquier celular.' },
  { icono: Zap, texto: 'Reservas más rápido: tus datos se llenan solos.' },
  { icono: CalendarCheck, texto: 'Las citas que ya hiciste con tu celular aparecen en tu cuenta.' },
]

/** Cuenta opcional del cliente: reservar nunca la exige. */
export function RegistroClientePage() {
  const { sesion, registrarCliente } = useAuth()
  const [params] = useSearchParams()
  const [datos, setDatos] = useState<RegistroCliente>({
    nombre: params.get('nombre') ?? '',
    celular: params.get('celular') ?? '',
    correo: '',
    clave: '',
  })
  const [errores, setErrores] = useState<Errores>({})
  const { error, enviando, enviar } = useEnvio()
  const volver = rutaSegura(params.get('volver'))

  if (sesion) return <Navigate to={destinoTrasIngresar(sesion, volver)} replace />

  const campo = (clave: keyof typeof datos) => ({
    value: datos[clave],
    error: errores[clave],
    onChange: (e: { target: { value: string } }) => setDatos({ ...datos, [clave]: e.target.value }),
  })

  return (
    <FormularioCuenta
      titulo="Crea tu cuenta"
      accion="Crear cuenta"
      error={error}
      enviando={enviando}
      onSubmit={() => {
        const nuevos = validarRegistroCliente(datos)
        setErrores(nuevos)
        if (!Object.keys(nuevos).length) enviar(() => registrarCliente(datos))
      }}
      intro={
        <>
          <p className="mb-3 text-suave">Es opcional: puedes reservar sin cuenta. Si la creas, tendrás:</p>
          <ul className="space-y-2 rounded-xl bg-fondo p-4 text-sm">
            {VENTAJAS.map(({ icono: Icono, texto }) => (
              <li key={texto} className="flex items-start gap-3">
                <Icono className="mt-0.5 size-4 shrink-0 text-marca" aria-hidden />
                {texto}
              </li>
            ))}
          </ul>
        </>
      }
      pie={
        <>
          <p>
            ¿Ya tienes cuenta?{' '}
            <Link to={volver ? `/ingresar?volver=${encodeURIComponent(volver)}` : '/ingresar'} className="enlace">Ingresa</Link>
          </p>
          <p>
            <Link to={volver ?? '/'} className="enlace">Seguir sin cuenta</Link>
          </p>
        </>
      }
    >
      <TextField label="Tu nombre" autoComplete="name" {...campo('nombre')} />
      <TextField
        label="Celular"
        type="tel"
        autoComplete="tel-national"
        placeholder="999 999 999"
        ayuda="Usa el mismo con el que reservas."
        {...campo('celular')}
      />
      <TextField label="Correo electrónico" type="email" autoCapitalize="none" autoComplete="email" ayuda="Con este correo iniciarás sesión." {...campo('correo')} />
      <TextField label="Contraseña" type="password" autoComplete="new-password" ayuda="Al menos 8 caracteres." {...campo('clave')} />
    </FormularioCuenta>
  )
}
