// Punto de entrada de la aplicación.
// Levanta el servidor HTTP usando la composición de dependencias.

const { createServer } = require('./src/config/container');

const PORT = process.env.PORT || 3000;

const app = createServer();

app.listen(PORT, () => {
  console.log(`🚀 API escuchando en http://localhost:${PORT}`);
  console.log(`   Prueba: GET http://localhost:${PORT}/api/ping`);
});
