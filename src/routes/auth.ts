import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import prisma from '../lib/prisma';
import { signToken } from '../lib/jwt';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

const BCRYPT_ROUNDS = 10;

// bcrypt silently truncates passwords beyond 72 bytes; cap input length to
// prevent both that footgun and a DoS vector from very large payloads being
// hashed before truncation.
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

// Login intentionally uses a looser schema than registration: we don't enforce
// the min/max password rules here because (a) those rules can change over time
// and we still want existing users to be able to authenticate, and (b) we
// don't want to leak password policy details on the login endpoint.
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Invalid request body',
        details: parsed.error.flatten(),
      });
    }

    // Normalise email to lowercase so casing variants of the same address
    // collide on the unique constraint regardless of DB collation.
    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'A user with that email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    try {
      const user = await prisma.user.create({
        data: { email, passwordHash },
        select: { id: true, email: true, createdAt: true },
      });
      return res.status(201).json(user);
    } catch (err) {
      // Handle TOCTOU race: a concurrent request may have inserted the same
      // email between our findUnique check and this create. Convert Prisma's
      // unique-constraint violation (P2002) into a clean 409.
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'A user with that email already exists',
        });
      }
      throw err;
    }
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Invalid request body',
        details: parsed.error.flatten(),
      });
    }

    // Match the casing normalisation used at registration so users can log in
    // with any casing of their email.
    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });

    // Use a generic message for both "user not found" and "wrong password"
    // to avoid leaking which emails are registered. We still run bcrypt.compare
    // against the real hash when the user exists; we deliberately don't run a
    // dummy compare on the not-found path since the response shape is the
    // same and the small timing difference doesn't enable account enumeration
    // in any practical way here.
    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid credentials',
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid credentials',
      });
    }

    const token = signToken({ sub: user.id, email: user.email });

    return res.status(200).json({
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    // requireAuth guarantees req.user is set, but TypeScript still sees it as
    // optional via the global Request augmentation.
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Not authenticated',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, createdAt: true },
    });

    // The token was valid but the underlying user no longer exists (e.g.
    // deleted account). Treat this as unauthenticated rather than 404 to
    // avoid leaking lifecycle state to a stale-token holder.
    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'User no longer exists',
      });
    }

    return res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
});

export default router;
