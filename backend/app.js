/**
 * @file Punto de entrada de la API REST de Club Referee.
 * Configura Express, los middlewares globales, la documentación y las rutas.
 */
require('dotenv').config({ quiet: true }); // Leer fichero .env (quiet: sin el mensaje "injected env")

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const morgan = require('./middlewares/morgan');
const error404 = require('./middlewares/error404');
const verifiedToken = require('./middlewares/verifiedToken');

const app = express();
const port = process.env.PORT || 3000;

// Middlewares globales
// Jest pone NODE_ENV='test': en los tests no se loguea cada petición (ensuciaría la salida)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(':method :url :status - :response-time ms :body'));
}
app.use(express.json()); // Parsear el body entrante a JSON
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Rutas de la API
// (se irán añadiendo en cada CRUD)
const authRoutes = require('./routes/auth.routes');
const arbitrosRoutes = require('./routes/arbitros.routes');
const competicionesRoutes = require('./routes/competiciones.routes');
const sedesRoutes = require('./routes/sedes.routes');
const turnosRoutes = require('./routes/turnos.routes');
const designacionesRoutes = require('./routes/designaciones.routes');

// Pública: es donde se consigue el token
app.use('/api/auth', authRoutes);

// Protegidas: verifiedToken va delante del router, así cubre TODAS sus rutas
// (GET, POST, PUT, PATCH y DELETE) sin tener que ponerlo ruta a ruta.
app.use('/api/arbitros', verifiedToken, arbitrosRoutes);
app.use('/api/competiciones', verifiedToken, competicionesRoutes);
app.use('/api/sedes', verifiedToken, sedesRoutes);
app.use('/api/turnos', verifiedToken, turnosRoutes);
app.use('/api/designaciones', verifiedToken, designacionesRoutes);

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
