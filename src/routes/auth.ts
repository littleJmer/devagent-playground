import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

const router = Router();

const BCRYPT_ROUNDS = 10;

// bcrypt silently truncates passwords beyond 72 bytes; cap input length to
// prevent both that footgun and a DoS vector from very large payloads being
// hashed before truncation.
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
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

export default router;
