import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { Prisma } from '@prisma/client';
import authRouter from './routes/auth';

dotenv.config();

const app = express();

app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/auth', authRouter);

// 404 handler for unmatched routes — JSON, not HTML.
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'NotFound', message: 'Route not found' });
});

// Error-handling middleware. Must have 4 args for Express to recognize it.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  // Avoid leaking stack traces to production logs; in dev/test, log fully.
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.error(err);
  } else {
    // eslint-disable-next-line no-console
    console.error(
      err instanceof Error ? `${err.name}: ${err.message}` : 'Unhandled error',
    );
  }

  // Map Prisma unique-constraint violations to 409 as a fallback in case a
  // route handler forwards one (e.g., a TOCTOU race that escaped local handling).
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === 'P2002'
  ) {
    return res.status(409).json({
      error: 'Conflict',
      message: 'A resource with that unique field already exists',
    });
  }

  const message =
    err instanceof Error ? err.message : 'An unexpected error occurred';
  return res.status(500).json({ error: 'InternalServerError', message });
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on port ${PORT}`);
  });
}

export default app;
