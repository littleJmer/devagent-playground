/**
 * Puerto (interfaz) del dominio para la operación de "ping".
 * Los adaptadores outbound deben implementar este contrato.
 *
 * En JavaScript no hay interfaces nativas, así que usamos una clase
 * abstracta como contrato/documentación.
 */
class PingPort {
  /**
   * @returns {Promise<{ message: string, timestamp: string }>}
   */
  async ping() {
    throw new Error('PingPort.ping() no implementado');
  }
}

module.exports = PingPort;
