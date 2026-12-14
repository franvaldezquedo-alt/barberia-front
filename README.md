# Barbería La Esquina — Frontend

React + TypeScript + Vite + Tailwind CSS 4. Requiere Node.js 22.12 o superior.

## Ejecutar (PowerShell)

    npm install
    npm run dev      # http://localhost:5173
    npm test
    npm run build    # genera dist/

## Estructura

    src/
      app/             rutas e inyección de dependencias (container.ts)
      domain/          modelos, contratos (ports) y reglas puras
      infrastructure/  cliente HTTP, un repositorio por contrato y almacenamiento del navegador
      features/        reserva, mis-citas, agenda, panel (barbería)
      shared/          componentes UI, hooks y utilidades
      layout/          cabecera y pie

## SOLID en el proyecto

- S: las reglas están en `domain/rules`, la carga de datos en hooks y repositorios, y la presentación en componentes.
- O: cambiar la fuente de datos es escribir otra clase y cambiar una línea en `container.ts`; las rutas por rol reciben la regla (`RutaPorRol`).
- L: cualquier implementación de un contrato de `domain/ports` puede reemplazar a otra sin tocar la UI.
- I: contratos pequeños (catálogo, disponibilidad, citas, agenda).
- D: la UI depende de `domain/ports`, no de implementaciones.

## API

La app siempre trabaja contra la API; no hay datos de prueba. Por defecto usa `http://localhost:8080/api`.
Para otra dirección, copia `.env.example` como `.env.local` y cambia `VITE_API_URL`.

Las respuestas son el JSON directo, sin envoltorio. Los errores se leen de `message` o `violations`.
Todas las rutas están en `src/infrastructure/http/rutas.ts`.

### Disponibles en el backend

| Método | Ruta | Cuerpo → respuesta |
|---|---|---|
| POST | /auth/login | `{ email, password }` → TokenResponse |
| POST | /auth/register (siempre crea rol CLIENTE) | `{ name, phone, mail, password }` → TokenResponse |
| POST | /barberias (ADMIN_PLATAFORMA) | RegistroBarberia → BarberiaCreada |

### Por implementar en el backend

Hasta que existan, sus pantallas muestran un error con la opción de reintentar.
Los `id` de servicios y barberos se esperan como texto.

| Método | Ruta | Devuelve |
|---|---|---|
| GET | /admin/barberias (ADMIN_PLATAFORMA) | BarberiaAdmin[] |
| GET | /barberias, /barberias/{slug} (públicas) | Barberia |
| GET | /barberias/{slug}/servicios, /barberos, /config-pago | catálogo |
| GET | /barberias/{slug}/disponibilidad?fecha&servicioId&barberoId | Turno[] |
| POST | /citas (cuerpo: NuevaCita) | Cita, o 409 si la hora se ocupó |
| GET | /citas/{codigo} | Cita, o 404 |
| POST | /citas/{codigo}/anulacion, /pago-reportado | 204 |
| GET | /clientes/yo/citas (CLIENTE) | Cita[] |
| GET | /agenda?desde&hasta, /agenda/por-validar (personal) | Cita[] |
| GET | /agenda/disponibilidad?fecha&servicioId&barberoId (personal) | Turno[] |
| POST | /agenda/citas/{codigo}/confirmacion-pago, /rechazo-pago | 204 |
| POST | /agenda/citas (cuerpo: CitaManual; nace CONFIRMADA, adelanto 0) | Cita |
| PUT | /agenda/citas/{codigo}/estado (cuerpo: `{ estado }`: CONFIRMADA, ATENDIDA, NO_ASISTIO o ANULADA) | 204 |
| GET | /gestion/barberia (personal) | MiBarberia; `slug` null si falta configurarla |
| GET | /gestion/servicios, /gestion/barberos (personal) | Servicio[], Barbero[] |
| GET, PUT | /gestion/config-pago (ADMIN_BARBERIA) | ConfigPago, 204 |
| POST, PUT, DELETE | /gestion/servicios, /gestion/servicios/{id} (ADMIN_BARBERIA) | 204 |
| POST, PUT, DELETE | /gestion/barberos, /gestion/barberos/{id} (ADMIN_BARBERIA) | 204 |

La barbería del personal sale del token, nunca de un parámetro.

Los tipos están en `src/domain/models`. El esquema de base de datos para Supabase está en `supabase/` (ver `supabase/README.md`). Si el front y la API usan puertos distintos, habilita CORS en Quarkus.

En el backend: genera códigos de reserva largos y aleatorios, limita los intentos de consulta y valida
de nuevo horario y disponibilidad.

## Adelanto por Yape (validación manual)

PENDIENTE_PAGO (30 min) → EN_REVISION → CONFIRMADA. Sin aviso a tiempo pasa a EXPIRADA; al rechazar, a ANULADA.

En el backend, el monto y el vencimiento se calculan en el servidor, y ANULADA y EXPIRADA no bloquean horario.
Marca las vencidas como EXPIRADA antes de crear una cita nueva, para que la restricción de cruces no las cuente.

## Acceso del personal

El panel (`/panel`, `/agenda`, `/pagos`, `/clientes`, `/mi-barberia`) requiere sesión de personal.
El front solo oculta la pantalla: la API debe exigir rol en todos los endpoints `/agenda/**` y `/gestion/**`.

## Roles y registro

- **Cliente**: reservar no exige cuenta. La cuenta es opcional (`/crear-cuenta`) y sirve para ver el historial
  desde cualquier equipo; al crearla, las citas hechas antes con ese celular pasan a su cuenta.
- **Barbería** (ADMIN_BARBERIA y BARBERO): no puede registrarse sola. Su cuenta la crea el administrador de la plataforma.
- **ADMIN_PLATAFORMA**: único que ve `/admin` y registra barberías. La API debe exigir este rol y no permitir
  crearlo desde ningún registro público.

## Pendiente

- Día de cierre desde la API (hoy en `domain/rules/horario.ts`).
