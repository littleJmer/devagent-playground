import jwt, { JwtPayload, SignOptions, Secret } from 'jsonwebtoken';

export interface AppJwtPayload extends JwtPayload {
  sub: string;
  email: string;
}

/**
 * Resolve the JWT secret at call time (not module load time) so tests and
 * runtime configuration can set process.env.JWT_SECRET freely. Throws if the
 * secret is missing rather than silently signing with a weak default.
 */
function getSecret(): Secret {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length === 0) {
    throw new Error('JWT_SECRET is not set');
  }
  return secret;
}

const DEFAULT_EXPIRES_IN: SignOptions['expiresIn'] = '7d';

/**
 * Sign a JWT with the given payload. `expiresIn` defaults to '7d' but can be
 * overridden per call.
 */
export function signToken(
  payload: AppJwtPayload,
  options: SignOptions = {},
): string {
  const { expiresIn = DEFAULT_EXPIRES_IN, ...rest } = options;
  return jwt.sign(payload, getSecret(), { expiresIn, ...rest });
}

/**
 * Verify a JWT and return its decoded payload. Throws on invalid or expired
 * tokens (callers should catch and translate to a 401).
 */
export function verifyToken(token: string): AppJwtPayload {
  const decoded = jwt.verify(token, getSecret());
  if (typeof decoded === 'string') {
    throw new Error('Unexpected string JWT payload');
  }
  return decoded as AppJwtPayload;
}
