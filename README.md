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

## Structure

- `src/index.ts` — Express app entrypoint (exports `app`, listens on `PORT`)
- `tsconfig.json` — TypeScript config
- `jest.config.js` — Jest + ts-jest config
- `.env.example` — environment variable template

## Stack

- express, bcrypt, jsonwebtoken, zod, prisma, @prisma/client, dotenv
- typescript, ts-node, jest, ts-jest, supertest

> Auth is not implemented yet — this is scaffolding only.
