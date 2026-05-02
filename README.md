# devagent-playground

Node.js + Express + TypeScript scaffolding.

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `DATABASE_URL` and `JWT_SECRET` in `.env`.

## Scripts

- `npm run dev` — run the server with ts-node
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run the compiled server from `dist/`
- `npm test` — run Jest tests
- `npm run prisma:generate` — regenerate the Prisma Client
- `npm run prisma:migrate` — create + apply a dev migration (interactive)
- `npm run prisma:deploy` — apply pending migrations in production
- `npm run prisma:studio` — open Prisma Studio

## Database (Prisma)

This project uses [Prisma](https://www.prisma.io/) with a PostgreSQL datasource.
The connection string is read from `DATABASE_URL` in `.env`.

### Schema

The schema lives in [`prisma/schema.prisma`](prisma/schema.prisma) and currently
defines a single `User` model:

| Field          | Type     | Notes                              |
| -------------- | -------- | ---------------------------------- |
| `id`           | String   | Primary key, `@default(cuid())`    |
| `email`        | String   | `@unique`                          |
| `passwordHash` | String   |                                    |
| `createdAt`    | DateTime | `@default(now())`                  |
| `updatedAt`    | DateTime | `@updatedAt`                       |

### First-time setup

After installing dependencies and configuring `.env`:

```bash
# 1. Generate the Prisma Client (TypeScript types + runtime)
npx prisma generate

# 2. Create and apply the initial migration (requires a reachable DATABASE_URL)
npx prisma migrate dev --name init
```

`prisma migrate dev` will create `prisma/migrations/<timestamp>_init/migration.sql`,
apply it to your database, and regenerate the client. Commit the generated
migration directory to source control.

In CI / production, apply migrations with:

```bash
npx prisma migrate deploy
```

### Using the client in code

Import the singleton from `src/lib/prisma.ts`:

```ts
import { prisma } from './lib/prisma';

const user = await prisma.user.findUnique({ where: { email } });
```

The singleton pattern prevents exhausting the database connection pool when
ts-node / hot-reload re-evaluates the module in development.

## Structure

- `src/index.ts` — Express app entrypoint (exports `app`, listens on `PORT`)
- `src/lib/prisma.ts` — singleton `PrismaClient`
- `prisma/schema.prisma` — Prisma schema
- `prisma/migrations/` — generated SQL migrations (created by `prisma migrate dev`)
- `tsconfig.json` — TypeScript config
- `jest.config.js` — Jest + ts-jest config
- `.env.example` — environment variable template

## Stack

- express, bcrypt, jsonwebtoken, zod, prisma, @prisma/client, dotenv
- typescript, ts-node, jest, ts-jest, supertest

> Auth is not implemented yet — this is scaffolding only.
