import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { TextField } from '@/shared/ui/TextField'
import { useAuth } from './AuthContext'
import { FormularioCuenta } from './FormularioCuenta'
import { destinoTrasIngresar, rutaSegura } from './navegacion'
import { useEnvio } from '@/shared/hooks/useEnvio'

export function LoginPage() {
  const { sesion, iniciar } = useAuth()
  const [params] = useSearchParams()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const { error, enviando, enviar } = useEnvio()
  const volver = rutaSegura(params.get('volver'))

  if (sesion) return <Navigate to={destinoTrasIngresar(sesion, volver)} replace />

  return (
    <FormularioCuenta
      titulo="Ingresar"
      accion="Ingresar"
      error={error}
      enviando={enviando}
      onSubmit={() => enviar(() => iniciar(correo, clave))}
      pie={
        <>
          <p>
            ¿Aún no tienes cuenta?{' '}
            <Link to={volver ? `/crear-cuenta?volver=${encodeURIComponent(volver)}` : '/crear-cuenta'} className="enlace">
              Créala gratis
            </Link>
          </p>
          <p>
            ¿Solo quieres reservar? <Link to="/" className="enlace">Hazlo sin cuenta</Link>
          </p>
        </>
      }
    >
      <TextField label="Correo electrónico" type="email" autoCapitalize="none" autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} />
      <TextField label="Contraseña" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
    </FormularioCuenta>
  )
}
