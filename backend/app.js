/**
 * @file Punto de entrada de la API REST de Club Referee.
 * Configura Express, los middlewares globales, la documentación y las rutas.
 */
require('dotenv').config(); // Leer fichero .env

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const morgan = require('./middlewares/morgan');
const error404 = require('./middlewares/error404');

const app = express();
const port = process.env.PORT || 3000;

// Middlewares globales
app.use(morgan(':method :url :status - :response-time ms :body'));
app.use(express.json()); // Parsear el body entrante a JSON
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Rutas de la API
// (se irán añadiendo en cada CRUD)
const arbitrosRoutes = require('./routes/arbitros.routes');
const competicionesRoutes = require('./routes/competiciones.routes');
const sedesRoutes = require('./routes/sedes.routes');
const turnosRoutes = require('./routes/turnos.routes');
const designacionesRoutes = require('./routes/designaciones.routes');

app.use('/api/arbitros', arbitrosRoutes);
app.use('/api/competiciones', competicionesRoutes);
app.use('/api/sedes', sedesRoutes);
app.use('/api/turnos', turnosRoutes);
app.use('/api/designaciones', designacionesRoutes);

// GET http://localhost:3000/api
app.get('/api', (req, res) => {
  res.status(200).json({ msg: 'API de Club Referee funcionando' });
});

// Documentación
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas no encontradas (siempre al final)
app.use(error404);

// Solo arranca el servidor si se ejecuta directamente (no en los tests)
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
  });
}

module.exports = app; // Exportar la app para los tests con Supertest
