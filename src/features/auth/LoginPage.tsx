import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { env } from '@/config/env'
import { TextField } from '@/shared/ui/TextField'
import { inicioDe, rutaSegura, useAuth } from './AuthContext'
import { FormularioCuenta } from './FormularioCuenta'
import { useEnvio } from './useEnvio'

export function LoginPage() {
  const { sesion, iniciar } = useAuth()
  const [params] = useSearchParams()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const { error, enviando, enviar } = useEnvio()
  const volver = rutaSegura(params.get('volver'))

  if (sesion) {
    const destino = sesion.rol === 'CLIENTE' ? (volver ?? '/mis-citas') : inicioDe(sesion)
    return <Navigate to={destino} replace />
  }

  return (
    <FormularioCuenta
      titulo="Ingresar"
      accion="Ingresar"
      error={error}
      enviando={enviando}
      onSubmit={() => enviar(() => iniciar(usuario, clave))}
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
          {env.dataSource === 'mock' && <p className="text-xs">Barbería de demo: barberia / barberia1234</p>}
        </>
      }
    >
      <TextField label="Celular o usuario" autoCapitalize="none" autoComplete="username" value={usuario} onChange={(e) => setUsuario(e.target.value)} />
      <TextField label="Contraseña" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
    </FormularioCuenta>
  )
}
