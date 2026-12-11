import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { env } from '@/config/env'
import { TextField } from '@/shared/ui/TextField'
import { esPersonal, useAuth } from './AuthContext'
import { FormularioCuenta } from './FormularioCuenta'
import { useEnvio } from './useEnvio'

export function LoginPage() {
  const { sesion, iniciar } = useAuth()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const { error, enviando, enviar } = useEnvio()

  if (sesion) return <Navigate to={esPersonal(sesion) ? '/agenda' : '/mis-citas'} replace />

  return (
    <FormularioCuenta
      titulo="Ingresar"
      accion="Ingresar"
      error={error}
      enviando={enviando}
      onSubmit={() => enviar(() => iniciar(usuario, clave))}
      pie={
        <>
          <p>¿Eres cliente? <Link to="/crear-cuenta" className="font-bold text-laton-claro underline">Crea tu cuenta</Link></p>
          <p>¿Tienes una barbería? <Link to="/registrar-barberia" className="font-bold text-laton-claro underline">Regístrala</Link></p>
          {env.dataSource === 'mock' && <p className="text-xs">Barbería de demo: admin / demo1234</p>}
        </>
      }
    >
      <TextField label="Celular o usuario" autoComplete="username" value={usuario} onChange={(e) => setUsuario(e.target.value)} />
      <TextField label="Contraseña" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
    </FormularioCuenta>
  )
}
