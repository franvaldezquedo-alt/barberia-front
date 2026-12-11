import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useServices } from '@/app/ServicesContext'
import { validarRegistroBarberia, type Errores } from '@/domain/rules/validacion'
import { FormularioCuenta } from '@/features/auth/FormularioCuenta'
import { useEnvio } from '@/features/auth/useEnvio'
import { TextField } from '@/shared/ui/TextField'

const VACIO = { nombreBarberia: '', nombreDueno: '', celular: '', barberos: '', usuario: '', clave: '' }

/** Alta de una barbería y de la cuenta de su dueño. Solo para el rol SUPERADMIN. */
export function NuevaBarberiaPage() {
  const { plataforma } = useServices()
  const navigate = useNavigate()
  const [datos, setDatos] = useState(VACIO)
  const [errores, setErrores] = useState<Errores>({})
  const { error, enviando, enviar } = useEnvio()

  const campo = (clave: keyof typeof VACIO) => ({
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
        const registro = {
          ...datos,
          barberos: datos.barberos.split(',').map((n) => n.trim()).filter(Boolean),
        }
        const nuevos = validarRegistroBarberia(registro)
        setErrores(nuevos)
        if (Object.keys(nuevos).length) return
        enviar(async () => {
          const creada = await plataforma.registrarBarberia(registro)
          navigate('/admin', { state: { creada } })
        })
      }}
      intro={<p className="text-suave">Se crea la barbería y la cuenta con la que su dueño entrará al panel.</p>}
      pie={<Link to="/admin" className="enlace">Volver a la lista</Link>}
    >
      <TextField label="Nombre de la barbería" maxLength={60} {...campo('nombreBarberia')} />
      <TextField label="Nombre del dueño (titular del Yape)" autoComplete="off" {...campo('nombreDueno')} />
      <TextField label="Celular con Yape y WhatsApp" type="tel" placeholder="999 999 999" {...campo('celular')} />
      <TextField label="Barberos" placeholder="Luis, Marco" ayuda="Separa los nombres con comas. El dueño podrá cambiarlos." {...campo('barberos')} />
      <TextField label="Usuario del dueño" autoCapitalize="none" autoComplete="off" {...campo('usuario')} />
      <TextField label="Contraseña inicial" type="password" autoComplete="new-password" ayuda="Al menos 8 caracteres. Entrégasela al dueño." {...campo('clave')} />
    </FormularioCuenta>
  )
}
