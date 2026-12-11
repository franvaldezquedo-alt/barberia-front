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
      infrastructure/  mock, http y almacenamiento local
      features/        reserva, mis-citas, agenda, panel (barbería)
      shared/          componentes UI, hooks y utilidades
      layout/          cabecera y pie

## SOLID en el proyecto

- S: las reglas están en `domain/rules`, la carga de datos en hooks y repositorios, y la presentación en componentes.
- O: una nueva fuente de datos es una clase nueva y una línea en `container.ts`.
- L: mock y HTTP cumplen los mismos contratos y son intercambiables.
- I: contratos pequeños (catálogo, disponibilidad, citas, agenda).
- D: la UI depende de `domain/ports`, no de implementaciones.

## Conectar tu API

Copia `.env.example` como `.env.local`, pon `VITE_DATA_SOURCE=http` y ajusta `VITE_API_URL`.
Las respuestas se esperan como `{ "data": ..., "message": "..." }` (ver `infrastructure/http/HttpClient.ts`).

| Método | Ruta | Devuelve |
|---|---|---|
| POST | /auth/login, /auth/registro-cliente, /auth/registro-barberia | Sesion |
| GET | /barberias, /barberias/{slug} | Barberia |
| GET | /barberias/{slug}/servicios, /barberos, /config-pago | catálogo |
| GET | /barberias/{slug}/disponibilidad?fecha&servicioId&barberoId | Turno[] |
| POST | /citas (cuerpo: NuevaCita) | Cita |
| GET | /citas/{codigo} | Cita, o 404 |
| POST | /citas/{codigo}/anulacion, /pago-reportado | 204 |
| GET | /clientes/yo/citas (con token; sin él devolver lista vacía) | Cita[] |
| GET | /agenda?desde&hasta, /agenda/por-validar (rol personal) | Cita[] |
| POST | /agenda/citas/{codigo}/confirmacion-pago, /rechazo-pago | 204 |
| POST | /agenda/citas (cuerpo: NuevaCita; nace CONFIRMADA, adelanto 0) | Cita |
| PUT | /agenda/citas/{codigo}/estado (cuerpo: `{ estado }`: CONFIRMADA, ATENDIDA, NO_ASISTIO o ANULADA) | 204 |
| POST, PUT, DELETE | /gestion/servicios, /gestion/servicios/{id} (rol ADMIN) | 204 |
| POST, PUT, DELETE | /gestion/barberos, /gestion/barberos/{id} (rol ADMIN) | 204 |
| PUT | /gestion/config-pago (rol ADMIN) | 204 |

La barbería del personal sale del token, nunca de un parámetro.

Los tipos están en `src/domain/models`. Si el front y la API usan puertos distintos, habilita CORS en Quarkus.

En el backend: genera códigos de reserva largos y aleatorios, limita los intentos de consulta y valida
de nuevo horario y disponibilidad.

## Adelanto por Yape (validación manual)

PENDIENTE_PAGO (30 min) → EN_REVISION → CONFIRMADA. Sin aviso a tiempo pasa a EXPIRADA; al rechazar, a ANULADA.

Antes de publicar, cambia el número, titular y WhatsApp en `infrastructure/mock/data.ts` (o en `config-pago` de la API).
En el backend, el monto y el vencimiento se calculan en el servidor, y ANULADA y EXPIRADA no bloquean horario.
Marca las vencidas como EXPIRADA antes de crear una cita nueva, para que la restricción de cruces no las cuente.

## Acceso del personal

El panel (`/panel`, `/agenda`, `/pagos`, `/clientes`, `/mi-barberia`) requiere sesión de personal. Demo: `admin` / `demo1234`. En mock, las cuentas viven en el navegador y no son seguras.
El front solo oculta la pantalla: la API debe exigir rol en todos los endpoints `/agenda/**` y `/gestion/**`.

## Pendiente

- Horario y días de cierre desde la API (hoy en `domain/rules/horario.ts`).
