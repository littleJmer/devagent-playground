/**
 * Controlador HTTP (adaptador inbound).
 * Traduce la petición HTTP -> caso de uso -> respuesta HTTP.
 */
class PingController {
  /**
   * @param {import('../../../../application/usecases/PingUseCase')} pingUseCase
   */
  constructor(pingUseCase) {
    this.pingUseCase = pingUseCase;
    this.handle = this.handle.bind(this);
  }

  async handle(req, res, next) {
    try {
      const result = await this.pingUseCase.execute();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = PingController;
