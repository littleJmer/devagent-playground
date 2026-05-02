// Augments Express's Request type with an optional `user` populated by the
// requireAuth middleware after a JWT has been verified. Kept as a global
// `declare` so handlers can read `req.user` without importing anything.

export {};

declare global {
  namespace Express {
    interface UserPayload {
      id: string;
      email: string;
    }

    interface Request {
      user?: UserPayload;
    }
  }
}
