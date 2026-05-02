import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt';

/**
 * Express middleware that requires a valid JWT in the `Authorization` header
 * using the `Bearer <token>` scheme.
 *
 * On success, attaches `req.user = { id, email }` (sourced from the token's
 * `sub` and `email` claims) and calls `next()`.
 *
 * On any failure (missing header, malformed scheme, invalid/expired token,
 * missing required claims) responds with 401 and a JSON error body matching
 * the rest of the API: `{ error, message }`.
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const header = req.header('authorization') ?? req.header('Authorization');

  if (!header) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing Authorization header',
    });
    return;
  }

  // Accept exactly "Bearer <token>" — case-insensitive on the scheme.
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid Authorization header format',
    });
    return;
  }

  const token = match[1].trim();
  if (!token) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid Authorization header format',
    });
    return;
  }

  try {
    const payload = verifyToken(token);

    if (!payload.sub || !payload.email) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid token payload',
      });
      return;
    }

    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    // Don't surface jsonwebtoken's internal error messages (e.g. "jwt expired",
    // "invalid signature") to clients; a generic message is enough.
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid or expired token',
    });
    return;
  }
}

export default requireAuth;
