const { Router } = require('express');

/**
 * Registra las rutas del recurso "ping".
 * @param {import('../controllers/PingController')} pingController
 */
function pingRoutes(pingController) {
  const router = Router();
  router.get('/ping', pingController.handle);
  return router;
}

module.exports = pingRoutes;
