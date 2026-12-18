# StudySpace API reference
All `/api` endpoints except registration/login/logout require the `studyspace_token` HTTP-only cookie.

## Auth
- `POST /api/auth/register` `{ name, username, email, password }`
- `POST /api/auth/login` `{ email, password }`
- `POST /api/auth/logout`
- `GET /api/auth/me`

## Sessions
- `GET /api/sessions` List recent sessions.
- `GET /api/sessions/active` Get the current active or paused session.
- `POST /api/sessions/start` `{ subject?, goalMinutes? }`
- `POST /api/sessions/:id/pause`
- `POST /api/sessions/:id/resume`
- `POST /api/sessions/:id/end`
- `PATCH /api/sessions/:id` `{ subject?, notes? }`
- `DELETE /api/sessions/:id`

## Rooms
- `GET /api/rooms` List open rooms visible to the user.
- `POST /api/rooms` `{ name, subject?, visibility? }`
- `POST /api/rooms/join` `{ code }`
- `GET /api/rooms/:id` Membership required.
- `POST /api/rooms/:id/invite` `{ userId }` (existing friend required).
- `POST /api/rooms/:id/leave`
- `POST /api/rooms/:id/close` Owner only.

## Social and profile
- `GET/PATCH /api/profile`
- `GET /api/friends`
- `GET /api/friends/search?q=username`
- `POST /api/friends/request` `{ userId }`
- `GET /api/friend-requests`
- `POST /api/friends/:id/respond` `{ accept: boolean }`
- `DELETE /api/friends/:id`
- `GET /api/notifications`
- `POST /api/notifications/:id/read`
- `GET /api/analytics`

## Socket.IO events
Client -> server: `room:join { roomId }`, `room:leave { roomId }`.
Server -> client: `room:presence { participants }`, `room:study-status { userId, status, session }`.
