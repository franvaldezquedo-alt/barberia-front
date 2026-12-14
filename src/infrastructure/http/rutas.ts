// Todas las rutas de la API, relativas a VITE_API_URL. Si el backend cambia una, se cambia solo aquí.
const id = encodeURIComponent

const barberia = (slug: string) => `/barberias/${id(slug)}`
const cita = (codigo: string) => `/citas/${id(codigo)}`
const citaAgenda = (codigo: string) => `/agenda/citas/${id(codigo)}`

const consultaTurnos = (fecha: string, servicioId: string, barberoId: string | null) =>
  new URLSearchParams({ fecha, servicioId, ...(barberoId && { barberoId }) })

export const RUTAS = {
  auth: {
    login: '/auth/login',
    registro: '/auth/register',
  },
  plataforma: {
    crearBarberia: '/barberias',
    barberias: '/admin/barberias',
  },
  catalogo: {
    barberias: '/barberias',
    barberia,
    servicios: (slug: string) => `${barberia(slug)}/servicios`,
    barberos: (slug: string) => `${barberia(slug)}/barberos`,
    configPago: (slug: string) => `${barberia(slug)}/config-pago`,
    turnos: (slug: string, fecha: string, servicioId: string, barberoId: string | null) =>
      `${barberia(slug)}/disponibilidad?${consultaTurnos(fecha, servicioId, barberoId)}`,
  },
  citas: {
    raiz: '/citas',
    mias: '/clientes/yo/citas',
    una: cita,
    anulacion: (codigo: string) => `${cita(codigo)}/anulacion`,
    pagoReportado: (codigo: string) => `${cita(codigo)}/pago-reportado`,
  },
  agenda: {
    entre: (desde: string, hasta: string) => `/agenda?${new URLSearchParams({ desde, hasta })}`,
    porValidar: '/agenda/por-validar',
    turnos: (fecha: string, servicioId: string, barberoId: string | null) =>
      `/agenda/disponibilidad?${consultaTurnos(fecha, servicioId, barberoId)}`,
    citas: '/agenda/citas',
    confirmacionPago: (codigo: string) => `${citaAgenda(codigo)}/confirmacion-pago`,
    rechazoPago: (codigo: string) => `${citaAgenda(codigo)}/rechazo-pago`,
    estado: (codigo: string) => `${citaAgenda(codigo)}/estado`,
  },
  gestion: {
    barberia: '/gestion/barberia',
    servicios: '/gestion/servicios',
    servicio: (servicioId: string) => `/gestion/servicios/${id(servicioId)}`,
    barberos: '/gestion/barberos',
    barbero: (barberoId: string) => `/gestion/barberos/${id(barberoId)}`,
    configPago: '/gestion/config-pago',
  },
} as const
