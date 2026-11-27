# BookService: Sistema de gestión de citas y clientes
Aplicación web Full Stack para administrar clientes, servicios y citas. Tiene dos interfaces independientes que comparten un mismo backend y una misma base de datos.

## Enlaces de producción
| Componente | URL |
|---|---|
| Panel administrativo (Angular) | https://proyecto-fullstack-citas.vercel.app |
| Plataforma de clientes (Next.js) | https://bookservice-clientes-seven.vercel.app |
| API (Node + Express) | https://bookservice-hzq3.onrender.com |

> El backend está en el plan gratuito de Render y se duerme tras 15 minutos sin uso; la primera petición puede tardar cerca de un minuto.

**Usuario administrador de prueba:** `admin@citas.com` / `Admin12345`
Los clientes se registran desde la plataforma de clientes.

## Tecnologías
- **Panel admin:** Angular 16, TypeScript, Reactive Forms, HttpClient, interceptor y guard
- **Plataforma de clientes:** Next.js (App Router), React, TypeScript, Context API
- **Backend:** Node.js, Express, TypeScript, Mongoose
- **Base de datos:** MongoDB Atlas
- **Seguridad:** JWT, bcrypt, roles, CORS, variables de entorno
- **Despliegue:** Render (API), Vercel (frontends), MongoDB Atlas

## Arquitectura
```
PROYECTO-FULLSTACK/
├── frontend-angular/      Panel administrativo
│   └── src/app/ (core, pages)
├── frontend-nextjs/       Plataforma de clientes
│   ├── app/ (login, register, servicios, citas, mis-citas)
│   ├── components/
│   ├── context/
│   └── services/
├── backend/
│   └── src/ (config, models, middleware, controllers, routes, server.ts, seed.ts)
├── README.md
└── .gitignore
```

Ambos frontends consumen la misma API REST. El navegador envía el token JWT en el encabezado `Authorization: Bearer <token>`.

## Funcionalidades
**Panel administrativo (rol admin):** inicio de sesión, dashboard con estadísticas, CRUD de clientes, servicios y citas, cambio de estado de citas, filtros por estado y fecha, listado de usuarios.
**Plataforma de clientes (rol client):** registro e inicio de sesión, catálogo de servicios con búsqueda, filtros y orden, agendar cita, historial, detalle y cancelación.
**Reglas de negocio:** no se permiten dos citas en el mismo horario, las citas deben ser futuras y el cliente solo ve y cancela sus propias citas.

## Modelo de datos (MongoDB)
- `users`: name, email, password (hash), role
- `clients`: name, phone, email, notes, user
- `services`: name, description, durationMin, price, active
- `appointments`: client, service, date, time, status, notes

## Endpoints principales
| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/me` | Autenticado |
| GET | `/api/users` | Admin |
| GET/POST/PUT/DELETE | `/api/services` | Lectura: autenticado; escritura: admin |
| GET/POST/PUT/DELETE | `/api/clients` | Admin |
| GET/POST | `/api/appointments` | Autenticado (el cliente solo ve las suyas) |
| PUT/DELETE | `/api/appointments/:id` | Admin |
| PATCH | `/api/appointments/:id/status` | Autenticado (el cliente solo puede cancelar la suya) |
| GET | `/api/dashboard/stats` | Admin |

## Instalación y ejecución local
Requisitos: Node.js 18 o superior, una base de datos MongoDB (Atlas) y Angular CLI 16 (`npm i -g @angular/cli@16`).

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env     # completa los valores
npm run seed             # crea el admin y servicios de ejemplo
npm run dev              # http://localhost:4000
```

Variables de `.env`: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URLS`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

### 2. Panel Angular
```bash
cd frontend-angular
npm install
ng serve                 # http://localhost:4200
```
La URL de la API se configura en `src/environments/`.

### 3. Plataforma Next.js
```bash
cd frontend-nextjs
npm install
npm run dev              # http://localhost:3000
```
Crea `.env.local` con `NEXT_PUBLIC_API_URL=http://localhost:4000/api`.

## Despliegue
- **Backend (Render):** Root Directory `backend`, build `npm install --include=dev && npm run build`, start `npm start`, con las variables de entorno configuradas.
- **Next.js (Vercel):** Root Directory `frontend-nextjs`, variable `NEXT_PUBLIC_API_URL`.
- **Angular (Vercel):** Root Directory `frontend-angular`, output `dist/frontend-angular`, con `vercel.json` para las rutas de la SPA.
- **CORS:** `CLIENT_URLS` en Render incluye las URLs de ambos frontends.

## Seguridad
Contraseñas con hash bcrypt, autenticación JWT, control de acceso por rol, rutas protegidas en backend y frontends, validación de datos en ambos lados, CORS configurado y credenciales en variables de entorno (nunca en el repositorio).

## Base de datos
Evidencia de conexión y estructura de colecciones: [docs/BD.md](docs/BD.md)

## Autor
[Flores Imán, Julio César] — PA4 [Programación web Avanzada]
