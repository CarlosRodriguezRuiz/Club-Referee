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
    └── modelo-entidad-relacion.drawio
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
1. Crea una base de datos en PostgreSQL, por ejemplo `club_referee`.
2. Ejecuta `backend/queries.sql` para crear las tablas y los datos de ejemplo.

### Backend
```bash
cd backend
cp .env.example .env   # y rellena tus datos
npm install
npm run dev            # http://localhost:3000/api
```
Documentación de la API: http://localhost:3000/api-docs

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev            # http://localhost:5173
```

## Flujo de trabajo con Git

- `main`: versión entregable
- `develop`: rama de trabajo
- `feature/<nombre>`: una rama por funcionalidad, que se mergea a `develop`

Antes de entregar, `develop` se mergea a `main`.

## Autor

Carlos Rodríguez Ruiz
