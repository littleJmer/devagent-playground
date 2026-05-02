/**
 * Caso de uso: ejecutar un ping de prueba.
 * Depende del puerto, no de una implementación concreta (inversión de dependencias).
 */
class PingUseCase {
  /**
   * @param {import('../../domain/ports/PingPort')} pingPort
   */
  constructor(pingPort) {
    this.pingPort = pingPort;
  }

  async execute() {
    return this.pingPort.ping();
  }
}

module.exports = PingUseCase;
