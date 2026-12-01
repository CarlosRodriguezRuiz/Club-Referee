/**
 * @file Configuración de Swagger (OpenAPI) para documentar la API.
 * Lee los comentarios @swagger escritos encima de cada ruta en /routes.
 */
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Club Referee API',
      version: '1.0.0',
      description: 'API REST para gestionar árbitros, competiciones, sedes, turnos y designaciones',
    },
    servers: [{ url: `http://localhost:${process.env.PORT || 3000}` }],
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
