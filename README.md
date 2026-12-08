# Club Referee

Aplicación FullStack para gestionar y **designar árbitros de fútbol** de una empresa de arbitraje de Madrid. Sustituye los avisos uno a uno por WhatsApp por una app donde el coordinador da de alta competiciones, sedes y turnos, y asigna árbitros a cada turno.

Proyecto individual del Bootcamp FullStack de The Bridge.

## Fase 1 (alcance actual)

Solo rol **admin** (coordinador).

- CRUD de **árbitros**, **competiciones**, **sedes**, **turnos** y **designaciones**
- Vista de **competiciones con sus sedes**
- Vista de **designaciones**, con filtros por fecha, competición y estado, y paginación
- Vista de **árbitros**
- Vista de **designaciones de un árbitro**
- Login del admin con **JWT**

## Tecnologías

| Parte | Tecnología |
|---|---|
| Frontend | React (Vite), React Router, axios, SASS (BEM, mobile-first), normalize.css |
| Backend | Node.js, Express, express-validator, JWT (jsonwebtoken + bcrypt) |
| Base de datos | PostgreSQL con `pg` (SQL) |
| Documentación | Swagger (`/api-docs`), JSDoc |
| Testing | Jest + Supertest (back), Vitest + React Testing Library (front) |

**¿Por qué SQL?** Los datos están muy relacionados (competición → sede → turno → designación ← árbitro). Las vistas necesitan cruzarlos con JOINs y hay que garantizar la integridad con claves foráneas.

## Estructura

```
club-referee/
├── backend/
│   ├── app.js              # servidor Express
│   ├── config/             # conexión a PostgreSQL y Swagger
│   ├── controllers/        # lógica de cada endpoint
│   ├── models/             # consultas a la base de datos
│   ├── routes/             # rutas /api/...
│   ├── middlewares/        # error404, morgan, JWT…
│   ├── validators/         # validaciones con express-validator
│   ├── utils/              # funciones auxiliares (regex…)
│   ├── seeders/            # crea el admin inicial con la contraseña hasheada
│   ├── migraciones/        # cambios de esquema sobre una BD ya creada
│   ├── tests/              # Jest + Supertest
│   └── queries.sql         # tablas y datos de ejemplo
├── frontend/
│   └── src/
│       ├── components/     # componentes reutilizables
│       ├── pages/          # vistas
│       ├── services/       # llamadas a la API con axios
│       ├── context/        # contextos (sesión del admin)
│       ├── hooks/          # custom hooks
│       └── styles/         # SASS: variables, mixins y estilos globales
└── docs/
    ├── modelo-entidad-relacion.drawio
    └── pruebas-postman.txt # ejemplos de peticiones para Postman
```

## Modelo de datos

El diagrama entidad-relación está en [`docs/modelo-entidad-relacion.drawio`](docs/modelo-entidad-relacion.drawio) (se abre con [draw.io](https://app.diagrams.net/)). En negro, lo que entra en la fase 1; en gris discontinuo, la fase 2.

Tablas de la fase 1 (ver [`backend/queries.sql`](backend/queries.sql)):

- `admins`
- `arbitros`
- `competiciones`
- `sedes` → pertenece a una competición
- `turnos` → en una sede
- `designaciones` → une turno, árbitro y el admin que la crea

## Puesta en marcha en local

### Base de datos
1. Crea la base de datos en PostgreSQL. Lleva mayúsculas, así que el nombre va entre comillas dobles:
   ```sql
   CREATE DATABASE "ClubReferee";
   ```
2. Ejecuta `backend/queries.sql` para crear las tablas y los datos de ejemplo.

### Backend
```bash
cd backend
cp .env.example .env   # y rellena tus datos (PG_*, ULTRA_SECRET_KEY y ADMIN_*)
npm install
npm run seed           # crea el admin con la contraseña de ADMIN_PASSWORD hasheada con bcrypt
npm run dev            # http://localhost:3000/api
```

`ULTRA_SECRET_KEY` es la clave con la que se firman los tokens: tiene que ser larga y aleatoria. Puedes generarla con:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Documentación de la API (Swagger): http://localhost:3000/api-docs

### Tests del backend
Con la base de datos arrancada (no hace falta el servidor):
```bash
cd backend
npm test
```
90 tests con Jest y Supertest: login, protección con token y todos los recursos. Cada test crea sus propios datos y los borra al terminar.

## API

Todas las rutas salvo el login piden la cabecera `Authorization: Bearer <token>`. El token se consigue en el login y caduca a las 8 horas.

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Login del admin (pública) → devuelve el token |
| GET · POST | `/api/arbitros` | Listar (paginado: `?page=&limit=`) · crear |
| GET · PUT · DELETE | `/api/arbitros/:id` | Ver · editar · borrar |
| GET | `/api/arbitros/:id/designaciones` | Vista: agenda del árbitro |
| GET · POST | `/api/competiciones` | Listar · crear |
| GET · PUT · DELETE | `/api/competiciones/:id` | Ver · editar · borrar (en cascada) |
| GET | `/api/competiciones/:id/sedes` | Vista: competición con sus sedes |
| GET · POST | `/api/sedes` | Listar (`?competicion=`) · crear |
| GET · PUT · DELETE | `/api/sedes/:id` | Ver · editar · borrar (en cascada) |
| GET · POST | `/api/turnos` | Listar (`?sede=`) · crear |
| GET · PUT · DELETE | `/api/turnos/:id` | Ver · editar · borrar (en cascada) |
| GET · POST | `/api/designaciones` | Listar (`?turno=`) · crear |
| GET | `/api/designaciones/detalle` | Vista con filtros (`fecha`, `competicion`, `sede`, `estado`, `arbitro`) y paginación |
| GET · PUT · DELETE | `/api/designaciones/:id` | Ver · editar · borrar |
| PATCH | `/api/designaciones/:id/estado` | Cambiar el estado (`sin_avisar`, `avisada`, `confirmada`, `rechazada`) |

El detalle de cada ruta (body, respuestas y errores) está en Swagger.

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev            # http://localhost:5173
```

## Despliegue

| | URL |
|---|---|
| Frontend (Vercel) | https://club-referee.vercel.app |
| API (Render) | https://club-referee-api.onrender.com/api |
| Swagger | https://club-referee-api.onrender.com/api-docs |

- **Base de datos:** PostgreSQL en Render (plan Free, Frankfurt), cargada con `backend/queries.sql` y el admin creado con `npm run seed`.
- **Backend:** Web Service de Render (Root Directory `backend`, `npm install` / `npm start`), con las variables `PG_*` de la conexión interna, `PG_SSL=true`, `ULTRA_SECRET_KEY` y `API_URL`.
- **Frontend:** Vercel (Root Directory `frontend`, Vite) con `VITE_API_URL` apuntando a la API. `frontend/vercel.json` reescribe todas las rutas a `index.html` para que recargar una ruta de la SPA no dé 404.

> Render Free se duerme: la primera petición puede tardar ~50 s.

## Flujo de trabajo con Git

- `main`: versión entregable
- `develop`: rama de trabajo
- `feature/<nombre>`: una rama por funcionalidad, que se mergea a `develop`

Antes de entregar, `develop` se mergea a `main`.

## Autor

Carlos Rodríguez Ruiz
