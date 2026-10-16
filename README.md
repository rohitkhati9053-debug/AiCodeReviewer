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

## Architecture

```mermaid
flowchart LR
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

The sample backend environment targets MongoDB and Redis on the local machine. Ensure MongoDB is running at `127.0.0.1:27017`; Redis is optional. Docker Compose sets its own internal service hostnames for the backend container.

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

## License

MIT
