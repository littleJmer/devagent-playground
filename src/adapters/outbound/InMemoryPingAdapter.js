const PingPort = require('../../domain/ports/PingPort');

/**
 * Adaptador outbound de prueba que implementa PingPort en memoria.
 * En el futuro podrías sustituirlo por un adaptador a BD, servicio externo, etc.
 */
class InMemoryPingAdapter extends PingPort {
  async ping() {
    return {
      message: 'pong',
      timestamp: new Date().toISOString(),
    };
  }
}

module.exports = InMemoryPingAdapter;
