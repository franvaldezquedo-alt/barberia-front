import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { validarRegistroCliente, type Errores } from '@/domain/rules/validacion'
import { TextField } from '@/shared/ui/TextField'
import { useAuth } from './AuthContext'
import { FormularioCuenta } from './FormularioCuenta'
import { useEnvio } from './useEnvio'

export function RegistroClientePage() {
  const { sesion, registrarCliente } = useAuth()
  const [datos, setDatos] = useState({ nombre: '', celular: '', clave: '' })
  const [errores, setErrores] = useState<Errores>({})
  const { error, enviando, enviar } = useEnvio()

  if (sesion) return <Navigate to="/" replace />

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
      pie={<p>¿Ya tienes cuenta? <Link to="/ingresar" className="font-bold text-laton-claro underline">Ingresa</Link></p>}
    >
      <TextField label="Tu nombre" autoComplete="name" {...campo('nombre')} />
      <TextField label="Celular" type="tel" autoComplete="tel-national" placeholder="999 999 999" {...campo('celular')} />
      <TextField label="Contraseña" type="password" autoComplete="new-password" {...campo('clave')} />
    </FormularioCuenta>
  )
}
