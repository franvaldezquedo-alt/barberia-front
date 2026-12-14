import { afterEach, describe, expect, it, vi } from 'vitest'
import { HttpClient } from './HttpClient'
import { HttpAuthRepository } from './repositories/HttpAuthRepository'
import { HttpCatalogoRepository } from './repositories/HttpCatalogoRepository'
import { HttpPlataformaRepository } from './repositories/HttpPlataformaRepository'

function preparar(respuesta: Response | Error, token: string | null = null) {
  const red = vi.fn<typeof fetch>(async () => {
    if (respuesta instanceof Error) throw respuesta
    return respuesta
  })
  vi.stubGlobal('fetch', red)
  const alVencerSesion = vi.fn()
  const http = new HttpClient({ baseUrl: 'http://api', obtenerToken: () => token, alVencerSesion })
  const enviado = () => {
    const [url, init] = red.mock.calls[0]
    return { url, method: init?.method, headers: init?.headers, cuerpo: JSON.parse(String(init?.body)) }
  }
  return { http, alVencerSesion, enviado }
}

const sesionDelBack = {
  accessToken: 'abc', tokenType: 'Bearer', expiresIn: 3600,
  user: { id: 8, username: 'admin-barberia', name: 'Carlos', role: 'ADMIN_BARBERIA', barberiaId: 3 },
}

afterEach(() => vi.unstubAllGlobals())

describe('login y registro', () => {
  it('envía email y password, y traduce la respuesta a Sesion', async () => {
    const { http, enviado } = preparar(Response.json(sesionDelBack))
    expect(await new HttpAuthRepository(http).iniciarSesion(' a@b.com ', 'clave1234')).toEqual({
      token: 'abc', nombre: 'Carlos', rol: 'ADMIN_BARBERIA', barberiaId: 3, celular: undefined,
    })
    expect(enviado()).toMatchObject({ url: 'http://api/auth/login', method: 'POST', cuerpo: { email: 'a@b.com', password: 'clave1234' } })
  })

  it('explica las credenciales incorrectas sin tratarlas como sesión vencida', async () => {
    const { http, alVencerSesion } = preparar(new Response(null, { status: 401 }))
    await expect(new HttpAuthRepository(http).iniciarSesion('a@b.com', 'x')).rejects.toThrow('Correo o contraseña incorrectos.')
    expect(alVencerSesion).not.toHaveBeenCalled()
  })

  it('registra al cliente con los campos del backend', async () => {
    const user = { id: 9, username: '987654321', name: 'Ana', role: 'CLIENTE', barberiaId: null }
    const { http, enviado } = preparar(Response.json({ ...sesionDelBack, user }, { status: 201 }))
    const sesion = await new HttpAuthRepository(http).registrarCliente({ nombre: 'Ana', celular: '987 654 321', correo: 'ana@b.com', clave: 'clave1234' })
    expect(sesion).toMatchObject({ rol: 'CLIENTE', celular: '987654321' })
    expect(enviado()).toMatchObject({ url: 'http://api/auth/register', cuerpo: { name: 'Ana', phone: '987654321', mail: 'ana@b.com', password: 'clave1234' } })
  })
})

describe('HttpClient', () => {
  it('envía el token', async () => {
    const { http, enviado } = preparar(Response.json({}), 'tok')
    await new HttpPlataformaRepository(http).registrarBarberia({ nombreBarberia: 'N', nombreDueno: 'A', celular: '987654321', correo: 'a@b.com', claveTemporal: 'clave1234' })
    expect(enviado()).toMatchObject({ url: 'http://api/barberias', headers: { Authorization: 'Bearer tok' } })
  })

  it('cierra la sesión si el servidor rechaza el token', async () => {
    const { http, alVencerSesion } = preparar(new Response(null, { status: 401 }), 'vencido')
    await expect(http.get('/agenda')).rejects.toThrow('Tu sesión venció')
    expect(alVencerSesion).toHaveBeenCalledOnce()
  })

  it('muestra los errores de validación del servidor', async () => {
    const { http } = preparar(Response.json({ violations: [{ message: 'uno' }, { message: 'dos' }] }, { status: 400 }))
    await expect(http.post('/x', {})).rejects.toThrow('uno. dos')
  })

  it('acepta respuestas sin cuerpo y avisa si no hay conexión', async () => {
    expect(await preparar(new Response(null, { status: 204 })).http.delete('/x')).toBeUndefined()
    await expect(preparar(new TypeError('red')).http.get('/x')).rejects.toThrow('No pudimos conectar')
  })

  it('una barbería inexistente es null, pero otros fallos se propagan', async () => {
    expect(await new HttpCatalogoRepository(preparar(new Response(null, { status: 404 })).http).obtenerBarberia('x')).toBeNull()
    await expect(new HttpCatalogoRepository(preparar(new Response(null, { status: 500 })).http).obtenerBarberia('x')).rejects.toThrow('500')
  })
})
