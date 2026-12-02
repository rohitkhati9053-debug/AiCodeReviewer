<<<<<<< HEAD
# AI Code Reviewer

[![CI](https://github.com/rohitkhati9053-debug/code-review-app/actions/workflows/ci.yml/badge.svg)](https://github.com/rohitkhati9053-debug/code-review-app/actions/workflows/ci.yml)

AI Code Reviewer is a full-stack product for authenticated, persistent, structured AI code reviews with chat history, side-by-side fixes, exports, public share links, caching, and rate limiting.

Live demo:
- Frontend: `https://code-review-app-xi.vercel.app`
- Backend health: `https://<your-render-service>.onrender.com/api/health`

Screenshots/GIF placeholders:
- `docs/screenshots/dashboard.png`
- `docs/screenshots/mobile.png`
- `docs/demo.gif`

## Features

- Secure signup/login with bcrypt, short-lived JWT access cookies, rotating refresh cookies, `/auth/me`, `/auth/refresh`, and logout.
- Protected app shell with session restore and one-time axios refresh on `401`.
- ChatGPT-style chat history with create, rename, delete, search, grouping, and persisted message timeline.
- Review modes for general review, bugs, security, performance, refactor, and documentation.
- Structured Gemini output: quality score, severity-tagged issues, line numbers, suggested fixes, and full corrected code.
- Side-by-side original/improved code, copy fixed code, Markdown/PDF export, and revocable public review links.
- MongoDB persistence, Redis cache for repeated reviews, Redis-backed rate limits with graceful degradation.
- Docker Compose local stack and CI for backend tests plus frontend build.
=======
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
>>>>>>> secondcommit

## Architecture

```mermaid
flowchart LR
<<<<<<< HEAD
  U[User] --> V[Vercel React App]
  V -->|credentials + cookies| R[Render Express API]
  R --> A[Auth Controllers]
  R --> C[Chat Controllers]
  R --> RV[Review Controllers]
  RV --> G[Gemini API]
  R --> M[(MongoDB Atlas)]
  R --> RD[(Upstash Redis)]
  RD -->|24h review cache| RV
  RD -->|rate limits| R
```

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite 6, React Router, Axios, react-simple-code-editor, Prism, lucide-react |
| Backend | Node 20, Express 4, Mongoose, Zod, Helmet, Pino, Morgan |
| Auth | bcrypt, JWT access token, rotating refresh token in httpOnly cookie |
| Data | MongoDB, Redis |
| AI | Google Gemini |
| DevOps | Docker, Docker Compose, Render, Vercel, GitHub Actions |
| Tests | Jest, Supertest, mongodb-memory-server |

## Folder Structure

```text
BackEnd/src
  config        env, MongoDB, Redis, Gemini client
  controllers   auth, chat, review, health
  middlewares   auth, validation, rate limits, errors
  models        User, Chat, Message, Review
  routes        versioned API routes
  services      AI, cache, token, stats
  utils         AppError, asyncHandler, logger
  validators    Zod schemas
Frontend/src
  components    layout, editor, review, chat, UI
  context       auth and theme providers
  hooks         useAuth, useChats, useReview
  pages         auth, dashboard, shared review, not found
  routes        protected/public route guards
  services      axios client and API modules
```

## Local Setup

Backend:

```bash
cd BackEnd
cp .env.example .env
npm install
npm run dev
```

Frontend:

```bash
cd Frontend
cp .env.example .env
npm install
npm run dev
```

Docker:

```bash
cp BackEnd/.env.example BackEnd/.env
docker compose up --build
```

The frontend runs at `http://localhost:5173` and the backend at `http://localhost:4000`.

## Environment Variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Vercel/Frontend | API base URL, for example `https://<render>.onrender.com/api/v1` |
| `NODE_ENV` | Render/Backend | `production` in deployed environments |
| `PORT` | Render/Backend | Server port, provided by Render |
| `CLIENT_URL` | Render/Backend | Exact Vercel origin, no trailing slash |
| `CORS_ORIGINS` | Render/Backend | Comma-separated allowed origins |
| `MONGO_URI` | Render/Backend | MongoDB Atlas connection string |
| `REDIS_URL` | Render/Backend | Upstash Redis URL |
| `GEMINI_API_KEY` | Render/Backend | Gemini API key |
| `GEMINI_MODEL` | Render/Backend | Gemini model name |
| `JWT_ACCESS_SECRET` | Render/Backend | 32+ character access-token secret |
| `JWT_REFRESH_SECRET` | Render/Backend | 32+ character refresh-token secret |
| `BCRYPT_COST` | Render/Backend | Password hash cost, default `12` |

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Render health check |
| `POST` | `/api/v1/auth/signup` | Create account |
| `POST` | `/api/v1/auth/login` | Log in |
| `POST` | `/api/v1/auth/refresh` | Rotate refresh token |
| `POST` | `/api/v1/auth/logout` | Clear session |
| `GET` | `/api/v1/auth/me` | Current user |
| `GET` | `/api/v1/chats` | List/search chats |
| `POST` | `/api/v1/chats` | Create chat |
| `PATCH` | `/api/v1/chats/:chatId` | Rename owned chat |
| `DELETE` | `/api/v1/chats/:chatId` | Delete owned chat |
| `GET` | `/api/v1/chats/:chatId/messages` | Paginated messages |
| `POST` | `/api/v1/reviews` | Create structured review |
| `POST` | `/api/v1/reviews/stream` | SSE review flow |
| `POST` | `/api/v1/reviews/:reviewId/share` | Create public link |
| `DELETE` | `/api/v1/reviews/:reviewId/share` | Revoke public link |
| `GET` | `/api/v1/public/reviews/:shareId` | Public read-only review |

## Security

- Passwords are hashed with bcrypt cost 12.
- Refresh tokens rotate and are stored only as hashes in MongoDB.
- Cookies are `httpOnly`; production cookies use `secure` and `sameSite: none` for Vercel-to-Render cross-site requests.
- Helmet, strict CORS allow-list, request body limits, Mongo sanitization, HPP protection, and ownership checks are applied.
- Consistent error JSON shape: `{ "success": false, "message": "...", "code": "..." }`.

## Caching And Rate Limiting

Redis stores a 24-hour cache keyed by a SHA-256 hash of code, mode, language, and model. Responses expose `X-Cache: HIT|MISS`.

Rate limits:
- Global: 100 requests per 15 minutes per IP.
- Auth: 10 requests per 15 minutes per IP.
- Reviews: 20 requests per hour per user.

If Redis is unavailable, the API logs a warning and continues with in-memory limits and no cache.

## Testing

```bash
cd BackEnd
npm test

cd ../Frontend
npm run build
```

## Deployment

Vercel frontend:
1. Set project Root Directory to `Frontend`.
2. Framework Preset: Vite.
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Set `VITE_API_URL=https://<your-render-service>.onrender.com/api/v1`.
6. Keep `Frontend/vercel.json` for SPA fallback.

Render backend:
1. Root Directory: `BackEnd`.
2. Build Command: `npm ci`.
3. Start Command: `node server.js`.
4. Health Check Path: `/api/health`.
5. Set the backend variables listed above.

Free Render services can cold start. The frontend surfaces slow first requests as loading states; a keep-warm monitor can reduce that delay.

## Future Improvements

- GitHub PR review import.
- Team workspaces and per-project review policies.
- Server-side PDF generation for branded reports.
- Model evaluation dashboard for review quality.
=======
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
>>>>>>> secondcommit

## License

MIT
