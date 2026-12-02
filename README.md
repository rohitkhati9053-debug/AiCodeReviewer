# Reviewly — AI Code Reviewer

Reviewly is a production-oriented AI code review workspace. It combines a protected chat experience, structured Gemini reviews, persistent history, Redis caching, secure rotating sessions, and deployable Next.js/NestJS services.

> The previous Vite/Express implementation remains in `Frontend/` and `BackEnd/` as a migration reference. The active v2 application lives in `apps/`.

## Product highlights

- Chat-first responsive interface with grouped history, project folders, saved reviews, archive, usage, and configuration surfaces.
- Review modes for bugs, security, performance, refactoring, explanation, documentation, and general quality.
- Structured results with a 0–100 score, line-level severity findings, suggested fixes, and original/improved code comparison.
- Lazy Monaco editor, source-file attachment validation, keyboard submission, streaming-ready loading/cancel UI, and Markdown/PDF-ready review data.
- Fifteen-minute access sessions and seven-day rotating refresh sessions stored as SHA-256 hashes; reuse revokes the token family.
- Ownership-scoped Mongo queries, validated DTOs, strict CORS, Helmet, request throttling, Redis result caching, and consistent API envelopes.

## Architecture

```mermaid
flowchart LR
  U[Developer] --> W[Next.js 15 Web]
  W -->|httpOnly cookies| A[NestJS API]
  A --> AU[Auth and guards]
  A --> C[Chats and reviews]
  C --> M[(MongoDB Atlas)]
  C --> R[(Upstash Redis)]
  C --> G[Gemini provider]
  A --> O[Pino logs and health]
```

| Layer | Technology |
| --- | --- |
| Web | Next.js 15 App Router, React 19, strict TypeScript, TanStack Query, motion, next-themes, Monaco |
| API | NestJS 11, Mongoose, Passport/JWT-compatible guards, class-validator, Swagger, Pino |
| Data | MongoDB 7, Redis 7 / Upstash |
| AI | Gemini structured JSON behind `AiProvider` |
| Delivery | npm workspaces, Docker multi-stage builds, GitHub Actions, Vercel, Render |

## Repository

```text
apps/web       Next.js UI and route protection
apps/api       NestJS API, auth, chat, review, cache, health
packages/shared  Shared Zod review contract and TypeScript types
Frontend       Legacy Vite client retained for migration reference
BackEnd        Legacy Express API retained for migration reference
```

## Local setup

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
npm run dev
```

Web: `http://localhost:3000`<br>
API: `http://localhost:4000/api/v1`<br>
Swagger in development: `http://localhost:4000/api/docs`

With containers:

```bash
cp apps/api/.env.example apps/api/.env
docker compose up --build
```

## Environment

| Variable | Service | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Vercel | Public Render API URL ending in `/api/v1` |
| `NODE_ENV` | Render | Set to `production` |
| `PORT` | Render | API port, normally supplied by Render |
| `CLIENT_URL` | Render | Exact Vercel origin, without a trailing slash |
| `CORS_ORIGINS` | Render | Comma-separated allowed origins |
| `MONGO_URI` | Render | MongoDB Atlas connection string |
| `REDIS_URL` | Render | Upstash Redis connection string |
| `GEMINI_API_KEY` | Render | Google AI Studio key |
| `GEMINI_MODEL` | Render | Model name, defaults to `gemini-2.5-flash` |
| `JWT_ACCESS_SECRET` | Render | Random secret of at least 32 characters |
| `JWT_REFRESH_SECRET` | Render | A different random secret of at least 32 characters |
| `BCRYPT_COST` | Render | Password hashing cost, default `12` |

Never commit `.env` files. Rotate any key that has ever appeared in Git history.

## Main API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Create account and session |
| `POST` | `/api/v1/auth/login` | Start session |
| `POST` | `/api/v1/auth/refresh` | Rotate refresh token |
| `POST` | `/api/v1/auth/logout` | Revoke session |
| `GET` | `/api/v1/auth/me` | Current user and usage |
| `GET/POST` | `/api/v1/chats` | Search/list or create chats |
| `PATCH/DELETE` | `/api/v1/chats/:id` | Rename/archive/move or soft-delete |
| `GET` | `/api/v1/chats/:id/messages` | Cursor-paginated messages |
| `POST` | `/api/v1/reviews` | Generate/cache a structured review |
| `POST/DELETE` | `/api/v1/reviews/:id/share` | Create or revoke a public token |
| `GET` | `/api/v1/reviews/public/:token` | Public read-only result |
| `GET` | `/api/v1/health` | Mongo and Redis health |

## Verification

```bash
npm run typecheck
npm run build
```

CI runs install, strict type checking, API tests, and both production builds. Review responses expose `X-Cache: HIT|MISS`. Global traffic is limited to 100 requests per 15 minutes, auth to 10 per 15 minutes, and reviews to 20 per hour.

## Deployment

1. Create MongoDB Atlas and Upstash Redis databases.
2. Create a Gemini API key and set all Render variables above.
3. Deploy this repository to Render using `render.yaml`; use `/api/v1/health` as the health check.
4. Import the repository into Vercel, set the root to the repository root, and set `NEXT_PUBLIC_API_URL` to the Render URL.
5. Set `CLIENT_URL` and `CORS_ORIGINS` on Render to the final Vercel URL, then verify signup → review → history → logout.

## Resume-ready impact statements

- Re-architected a JavaScript MERN prototype into a strict TypeScript monorepo with Next.js 15, NestJS 11, and shared runtime schemas.
- Designed a responsive AI review workspace with seven review modes, line-level findings, code diffs, accessibility states, and reduced-motion support.
- Implemented 15-minute access tokens and rotating seven-day refresh sessions with hashed storage and token-family reuse detection.
- Added 24-hour content-addressed Redis caching and tiered API throttles, reducing duplicate model requests while degrading safely during cache outages.
- Containerized the web, API, MongoDB, and Redis stack and added CI gates for type checking, tests, and production builds.

## License

MIT
