# StudySpace

A calm, social study tracker with persistent server-timed sessions and invite-code study rooms.

## Requirements
- Node.js 20+
- PostgreSQL 14+

## Setup
1. Start PostgreSQL locally with `docker compose up -d` (or use a managed PostgreSQL instance).
2. Copy `.env.example` to `server/.env` (or place a root `.env`) and set `DATABASE_URL`, `JWT_SECRET`, and `CLIENT_ORIGIN`.
3. Install dependencies from the repository root: `npm install`.
4. Generate Prisma client: `npm run db:generate`.
5. Create the database and apply migrations: `npm run db:migrate`. This creates the initial Prisma migration and applies it.
6. Start both apps: `npm run dev`.

Client: http://localhost:5173 · API: http://localhost:4000/api · Health: http://localhost:4000/health

## Architecture
- `client/`: React + TypeScript + Vite single-page app.
- `server/`: Express REST API, JWT cookie auth, Socket.IO presence, Prisma/PostgreSQL.
- Study durations are derived on the server from start/pause/resume timestamps. Browser intervals are display-only.

## Core API
- `POST /api/auth/register`, `/login`, `/logout`; `GET /api/auth/me`
- `GET/PATCH /api/profile`
- `GET /api/sessions`, `GET /api/sessions/active`, `POST /api/sessions/start`, `POST /api/sessions/:id/pause`, `/resume`, `/end`, `PATCH/DELETE /api/sessions/:id`
- `GET/POST /api/rooms`, `POST /api/rooms/join`, `GET /api/rooms/:id`, `POST /api/rooms/:id/leave`, `POST /api/rooms/:id/close`
- `GET /api/analytics`, `GET /api/friends`, `GET /api/friends/search?q=`, `POST /api/friends/request`, `GET /api/friend-requests`, `POST /api/friends/:id/respond`, `DELETE /api/friends/:id`, `GET /api/notifications`, `POST /api/notifications/:id/read`
- `POST /api/rooms/:id/invite` sends an invitation to an accepted friend.

## Realtime
Socket.IO authenticates using the same HTTP-only cookie. Clients join `room:<roomId>` only after membership is verified. Server broadcasts presence and participant session status. A socket disconnect never ends a study session.

## Security notes
Use HTTPS in production, set a strong `JWT_SECRET`, configure `CLIENT_ORIGIN` to the exact frontend origin, and set secure cookies by running with `NODE_ENV=production`. Add a managed PostgreSQL instance and backups before production deployment.
