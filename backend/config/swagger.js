/**
 * @file Configuración de Swagger (OpenAPI) para documentar la API.
 * Lee los comentarios @swagger escritos encima de cada ruta en /routes.
 *
 * Aquí va lo COMÚN a todas las rutas (components), para no repetirlo:
 *  - securitySchemes: el candado "Bearer" (botón Authorize de /api-docs).
 *  - schemas: la forma de cada recurso (Arbitro, Sede...). En las rutas se usan con $ref.
 *  - responses: respuestas que se repiten (400, 401, 404).
 *  - parameters: el :id de la URL.
 */
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Club Referee API',
      version: '1.0.0',
      description:
        'API REST para gestionar árbitros, competiciones, sedes, turnos y designaciones.\n\n' +
        '**Cómo probarla:** haz `POST /api/auth/login`, copia el `token` de la respuesta, ' +
        'pulsa **Authorize** (arriba a la derecha) y pégalo. A partir de ahí todas las rutas ' +
        'mandan la cabecera `Authorization: Bearer <token>`.',
    },
    // En producción (Render) API_URL es la URL pública del servicio; en local, localhost
    servers: [{ url: process.env.API_URL || `http://localhost:${process.env.PORT || 3000}` }],

    // Seguridad global: TODAS las rutas piden token salvo las que digan "security: []" (el login)
    security: [{ bearerAuth: [] }],

    tags: [
      { name: 'Auth', description: 'Login del administrador (público)' },
      { name: 'Árbitros' },
      { name: 'Competiciones' },
      { name: 'Sedes' },
      { name: 'Turnos' },
      { name: 'Designaciones' },
    ],

    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },

      parameters: {
        IdPath: {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Id numérico (entero ≥ 1)',
          schema: { type: 'integer', minimum: 1 },
          example: 1,
        },
      },

      responses: {
        ErrorValidacion: {
          description: 'Datos no válidos (lo responde validateFields)',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorValidacion' },
            },
          },
        },
        NoAutorizado: {
          description: 'Falta el token, es falso o ha caducado (lo responde verifiedToken)',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Mensaje' },
              example: { msg: 'Acceso denegado: falta el token (Authorization: Bearer <token>)' },
            },
          },
        },
        NoEncontrado: {
          description: 'No existe ningún registro con ese id',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Mensaje' },
              example: { msg: 'No encontrado' },
            },
          },
        },
      },

      schemas: {
        // ---------- Genéricos ----------
        Mensaje: {
          type: 'object',
          properties: { msg: { type: 'string' } },
        },
        ErrorValidacion: {
          type: 'object',
          properties: {
            msg: { type: 'string', example: 'Datos no válidos' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  campo: { type: 'string', example: 'telefono' },
                  msg: { type: 'string', example: 'El teléfono es obligatorio' },
                },
              },
            },
          },
        },

        // ---------- Auth ----------
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', example: 'ruben@clubreferee.es' },
            password: { type: 'string', format: 'password', example: 'tu-contraseña' },
          },
        },
        Admin: {
          type: 'object',
          properties: {
            id_admin: { type: 'integer', example: 1 },
            nombre: { type: 'string', example: 'Rubén' },
            email: { type: 'string', example: 'ruben@clubreferee.es' },
          },
        },

        // ---------- Árbitros ----------
        ArbitroInput: {
          type: 'object',
          required: ['nombre', 'apellidos', 'telefono'],
          properties: {
            nombre: { type: 'string', maxLength: 60, example: 'Andrea' },
            apellidos: { type: 'string', maxLength: 30, example: 'Martín' },
            telefono: {
              type: 'string',
              pattern: '^[6789]\\d{8}$',
              description: '9 dígitos, empieza por 6, 7, 8 o 9. Único.',
              example: '600111222',
            },
            email: { type: 'string', maxLength: 40, description: 'Opcional. Único.', example: 'andrea@mail.com' },
            municipio: { type: 'string', maxLength: 25, example: 'Moralzarzal' },
            tiene_coche: { type: 'boolean', default: false, example: true },
            activo: { type: 'boolean', default: true, example: true },
          },
        },
        Arbitro: {
          allOf: [
            { type: 'object', properties: { id_arbitro: { type: 'integer', example: 1 } } },
            { $ref: '#/components/schemas/ArbitroInput' },
          ],
        },

        // ---------- Competiciones ----------
        CompeticionInput: {
          type: 'object',
          description: 'Todos los campos son opcionales.',
          properties: {
            nombre: { type: 'string', maxLength: 100, nullable: true, example: 'Liga Moralzarzal' },
            tipo: { type: 'string', enum: ['liga', 'torneo'], default: 'liga' },
            temporada: {
              type: 'string',
              description: 'Un año (2026) o dos seguidos (2026-2027)',
              example: '2026-2027',
            },
          },
        },
        Competicion: {
          allOf: [
            { type: 'object', properties: { id_competicion: { type: 'integer', example: 1 } } },
            { $ref: '#/components/schemas/CompeticionInput' },
          ],
        },

        // ---------- Sedes ----------
        SedeInput: {
          type: 'object',
          required: ['nombre', 'id_competicion'],
          properties: {
            nombre: { type: 'string', maxLength: 100, example: 'Polideportivo Municipal Santa Ana' },
            direccion: { type: 'string', maxLength: 150, example: 'C/ Santa Ana, 3' },
            municipio: { type: 'string', maxLength: 60, example: 'El Escorial' },
            num_campos: { type: 'integer', minimum: 1, default: 1, example: 2 },
            id_competicion: { type: 'integer', description: 'Debe existir', example: 1 },
          },
        },
        Sede: {
          allOf: [
            { type: 'object', properties: { id_sede: { type: 'integer', example: 1 } } },
            { $ref: '#/components/schemas/SedeInput' },
          ],
        },

        // ---------- Turnos ----------
        TurnoInput: {
          type: 'object',
          required: ['inicio', 'fin', 'id_sede'],
          properties: {
            inicio: {
              type: 'string',
              description: 'Fecha y hora ISO 8601. Se guarda tal cual (sin zona horaria).',
              example: '2026-12-05T10:00:00',
            },
            fin: {
              type: 'string',
              description: 'Tiene que ser posterior a inicio (puede ser otro día).',
              example: '2026-12-05T13:00:00',
            },
            campo: { type: 'string', maxLength: 30, example: 'Campo 1' },
            n_partidos: { type: 'integer', minimum: 1, nullable: true, example: 4 },
            id_sede: { type: 'integer', description: 'Debe existir', example: 1 },
          },
        },
        Turno: {
          allOf: [
            { type: 'object', properties: { id_turno: { type: 'integer', example: 1 } } },
            { $ref: '#/components/schemas/TurnoInput' },
          ],
        },

        // ---------- Designaciones ----------
        DesignacionInput: {
          type: 'object',
          required: ['id_turno', 'id_arbitro'],
          description: 'id_admin NO se manda: el servidor lo saca del token.',
          properties: {
            id_turno: { type: 'integer', example: 4 },
            id_arbitro: { type: 'integer', example: 2 },
            rol: { type: 'string', enum: ['Árbitro 1', 'Árbitro 2'], default: 'Árbitro 1' },
            hora_llegada: { type: 'string', pattern: '^([01]\\d|2[0-3]):[0-5]\\d$', example: '09:30' },
          },
        },
        EstadoInput: {
          type: 'object',
          required: ['estado'],
          properties: {
            estado: { type: 'string', enum: ['sin_avisar', 'avisada', 'confirmada', 'rechazada'] },
            motivo_rechazo: {
              type: 'string',
              maxLength: 255,
              description: 'Obligatorio si estado es "rechazada". Con otro estado se borra.',
              example: 'Tengo partido como jugador',
            },
          },
        },
        Designacion: {
          type: 'object',
          properties: {
            id_designacion: { type: 'integer', example: 1 },
            id_turno: { type: 'integer', example: 1 },
            id_arbitro: { type: 'integer', example: 1 },
            id_admin: { type: 'integer', nullable: true, example: 1 },
            rol: { type: 'string', enum: ['Árbitro 1', 'Árbitro 2'] },
            estado: { type: 'string', enum: ['sin_avisar', 'avisada', 'confirmada', 'rechazada'] },
            fecha_creacion: { type: 'string', example: '2026-12-01 18:30:00' },
            fecha_respuesta: { type: 'string', nullable: true },
            motivo_rechazo: { type: 'string', nullable: true },
            hora_llegada: { type: 'string', nullable: true, example: '09:30:00' },
          },
        },
        DesignacionDetalle: {
          type: 'object',
          description: 'Fila de la vista con JOIN: datos legibles en vez de ids',
          properties: {
            id_designacion: { type: 'integer', example: 1 },
            inicio: { type: 'string', example: '2026-12-05 10:00:00' },
            fin: { type: 'string', example: '2026-12-05 13:00:00' },
            campo: { type: 'string', example: 'Campo 1' },
            sede: { type: 'string', example: 'Polideportivo Municipal Santa Ana' },
            competicion: { type: 'string', example: 'Liga Moralzarzal' },
            arbitro: { type: 'string', example: 'Andrea Martín' },
            rol: { type: 'string', example: 'Árbitro 1' },
            estado: { type: 'string', example: 'confirmada' },
          },
        },
      },
    },
  },
  // Ruta absoluta (desde este archivo) para que funcione lances el servidor desde donde lo lances.
  // replace: en Windows path.join usa "\" y el buscador de archivos (glob) necesita "/".
  apis: [path.join(__dirname, '../routes/*.js').replace(/\\/g, '/')],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
