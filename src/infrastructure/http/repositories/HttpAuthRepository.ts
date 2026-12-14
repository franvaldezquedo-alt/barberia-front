import type { RegistroCliente, Rol, Sesion } from '@/domain/models'
import type { AuthRepository } from '@/domain/ports'
import { soloDigitos } from '@/domain/rules/validacion'
import type { HttpClient } from '../HttpClient'
import { RUTAS } from '../rutas'

/** TokenResponse del backend. */
interface TokenResponse {
  accessToken: string
  user: { username: string; name: string; role: Rol; barberiaId: number | null }
}

const aSesion = ({ accessToken, user }: TokenResponse): Sesion => ({
  token: accessToken,
  nombre: user.name,
  rol: user.role,
  barberiaId: user.barberiaId ?? undefined,
  celular: user.role === 'CLIENTE' ? user.username : undefined, // el usuario del cliente es su celular
})

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}

  async iniciarSesion(correo: string, clave: string) {
    const cuerpo = { email: correo.trim(), password: clave }
    return aSesion(
      await this.http.post<TokenResponse>(RUTAS.auth.login, cuerpo, { 401: 'Correo o contraseña incorrectos.' }),
    )
  }

  async registrarCliente(datos: RegistroCliente) {
    const cuerpo = {
      name: datos.nombre.trim(),
      phone: soloDigitos(datos.celular),
      mail: datos.correo.trim(),
      password: datos.clave,
    }
    return aSesion(
      await this.http.post<TokenResponse>(RUTAS.auth.registro, cuerpo, {
        409: 'Ese celular o correo ya tiene una cuenta. Inicia sesión.',
      }),
    )
  }
}
