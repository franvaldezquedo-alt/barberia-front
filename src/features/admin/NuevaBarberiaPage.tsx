import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import type { RegistroBarberia } from '@/domain/models'
import { validarRegistroBarberia, type Errores } from '@/domain/rules/validacion'
import { FormularioCuenta } from '@/features/auth/FormularioCuenta'
import { useEnvio } from '@/shared/hooks/useEnvio'
import { TextField } from '@/shared/ui/TextField'

const VACIO: RegistroBarberia = {
  nombreBarberia: '',
  nombreDueno: '',
  celular: '',
  correo: '',
  claveTemporal: '',
}

/** Deja los datos como los espera el backend: celular sin espacios, correo en minúsculas. */
const normalizar = (d: RegistroBarberia): RegistroBarberia => ({
  nombreBarberia: d.nombreBarberia.trim(),
  nombreDueno: d.nombreDueno.trim(),
  celular: d.celular.replace(/\D/g, ''),
  correo: d.correo.trim().toLowerCase(),
  claveTemporal: d.claveTemporal,
})

/**
 * Alta de una barbería y de la cuenta de su dueño. Solo para ADMIN_PLATAFORMA.
 * El dueño completa después su configuración (Yape, enlace, horarios, barberos).
 */
export function NuevaBarberiaPage() {
  const { plataforma } = useServices()
  const navigate = useNavigate()
  const [datos, setDatos] = useState<RegistroBarberia>(VACIO)
  const [errores, setErrores] = useState<Errores>({})
  const { error, enviando, enviar } = useEnvio()

  const campo = (clave: keyof RegistroBarberia) => ({
    value: datos[clave],
    error: errores[clave],
    onChange: (e: { target: { value: string } }) => setDatos({ ...datos, [clave]: e.target.value }),
  })

  return (
    <FormularioCuenta
      titulo="Registrar barbería"
      accion="Registrar barbería"
      error={error}
      enviando={enviando}
      onSubmit={() => {
        const registro = normalizar(datos)
        const nuevos = validarRegistroBarberia(registro)
        setErrores(nuevos)
        if (Object.keys(nuevos).length) return
        enviar(async () => {
          const creada = await plataforma.registrarBarberia(registro)
          navigate('/admin', { state: { creada } })
        })
      }}
      intro={
        <p className="text-suave">
          Se crea la barbería y la cuenta de su dueño. Él completará su configuración (Yape, enlace, horarios y
          barberos) al ingresar.
        </p>
      }
      pie={<Link to="/admin" className="enlace">Volver a la lista</Link>}
    >
      <TextField label="Nombre de la barbería" maxLength={100} {...campo('nombreBarberia')} />
      <TextField label="Nombre del dueño" autoComplete="off" maxLength={100} {...campo('nombreDueno')} />
      <TextField
        label="Celular del dueño"
        type="tel"
        inputMode="numeric"
        placeholder="999 999 999"
        ayuda="Se usará como WhatsApp de contacto. El dueño podrá cambiarlo."
        {...campo('celular')}
      />
      <TextField
        label="Correo del dueño"
        type="email"
        autoCapitalize="none"
        autoComplete="off"
        ayuda="Con este correo iniciará sesión."
        {...campo('correo')}
      />
      <TextField
        label="Contraseña temporal"
        type="password"
        autoComplete="new-password"
        ayuda="Al menos 8 caracteres. Entrégasela al dueño; podrá cambiarla después."
        {...campo('claveTemporal')}
      />
    </FormularioCuenta>
  )
}
