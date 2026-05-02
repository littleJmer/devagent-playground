const express = require('express');

// Adaptadores outbound (implementaciones de los puertos)
const InMemoryPingAdapter = require('../adapters/outbound/InMemoryPingAdapter');

// Casos de uso
const PingUseCase = require('../application/usecases/PingUseCase');

// Adaptadores inbound (HTTP)
const PingController = require('../adapters/inbound/http/controllers/PingController');
const pingRoutes = require('../adapters/inbound/http/routes/pingRoutes');
const errorHandler = require('../adapters/inbound/http/middlewares/errorHandler');

/**
 * Composition Root: aquí se cablean todas las dependencias.
 * Cambiar una implementación (ej. otro adaptador) sólo requiere tocar este archivo.
 */
function createServer() {
  // 1. Instanciar adaptadores outbound
  const pingAdapter = new InMemoryPingAdapter();

  // 2. Instanciar casos de uso inyectando los puertos
  const pingUseCase = new PingUseCase(pingAdapter);

  // 3. Instanciar controladores (adaptadores inbound) con los casos de uso
  const pingController = new PingController(pingUseCase);

  // 4. Configurar Express
  const app = express();
  app.use(express.json());

  // Rutas montadas bajo /api
  app.use('/api', pingRoutes(pingController));

  // 404
  app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
  });

  // Manejo central de errores
  app.use(errorHandler);

  return app;
}

module.exports = { createServer };
