import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { validarRegistroBarberia, type Errores } from '@/domain/rules/validacion'
import { TextField } from '@/shared/ui/TextField'
import { esPersonal, useAuth } from './AuthContext'
import { FormularioCuenta } from './FormularioCuenta'
import { useEnvio } from './useEnvio'

const VACIO = { nombreBarberia: '', nombreDueno: '', celular: '', barberos: '', usuario: '', clave: '' }

export function RegistroBarberiaPage() {
  const { sesion, registrarBarberia } = useAuth()
  const [datos, setDatos] = useState(VACIO)
  const [errores, setErrores] = useState<Errores>({})
  const { error, enviando, enviar } = useEnvio()

  if (esPersonal(sesion)) return <Navigate to="/panel" replace />

  const campo = (clave: keyof typeof VACIO) => ({
    value: datos[clave],
    error: errores[clave],
    onChange: (e: { target: { value: string } }) => setDatos({ ...datos, [clave]: e.target.value }),
  })

  return (
    <FormularioCuenta
      titulo="Registra tu barbería"
      accion="Registrar barbería"
      error={error}
      enviando={enviando}
      onSubmit={() => {
        const registro = {
          ...datos,
          barberos: datos.barberos.split(',').map((n) => n.trim()).filter(Boolean),
        }
        const nuevos = validarRegistroBarberia(registro)
        setErrores(nuevos)
        if (!Object.keys(nuevos).length) enviar(() => registrarBarberia(registro))
      }}
    >
      <TextField label="Nombre de la barbería" maxLength={60} {...campo('nombreBarberia')} />
      <TextField label="Nombre del dueño (titular del Yape)" autoComplete="name" {...campo('nombreDueno')} />
      <TextField label="Celular con Yape y WhatsApp" type="tel" placeholder="999 999 999" {...campo('celular')} />
      <TextField label="Barberos" placeholder="Luis, Marco" ayuda="Separa los nombres con comas. Luego podrás cambiarlos." {...campo('barberos')} />
      <TextField label="Usuario para ingresar" autoCapitalize="none" autoComplete="username" {...campo('usuario')} />
      <TextField label="Contraseña" type="password" autoComplete="new-password" {...campo('clave')} />
    </FormularioCuenta>
  )
}
