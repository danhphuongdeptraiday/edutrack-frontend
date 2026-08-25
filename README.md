# EduTrack Frontend

A React + Vite single-page app for the [EduTrack backend](../backend) — a
small LMS where teachers build classes of 3 levels x 5 lessons x 5
questions, and students work through them in order.

No SSR, no Next.js — this app is entirely behind a login, so a plain SPA is
enough. It's a thin, functional client over the REST API; the learning
curriculum for this project lives in the backend repo's
[`lessons/`](../backend/lessons/00-how-to-use-this-curriculum/README.md),
since the backend is the intended focus.

## Getting started

Make sure the backend is running first (see its README), then:

```bash
npm install
cp .env.example .env   # points at the local backend by default
npm run dev            # http://localhost:5173
```

## How it's put together

- `src/api/client.js` — a thin `fetch` wrapper that attaches
  `Authorization: Bearer <token>` and normalizes error responses into a
  typed `ApiError`.
- `src/context/AuthContext.jsx` — holds the logged-in user and JWT
  (persisted to `localStorage`), exposes `login()`/`logout()`.
- `src/routes/ProtectedRoute.jsx` — redirects to `/login` if unauthenticated,
  or to `/` if the logged-in user's role doesn't match the route (a student
  can't land on a teacher page and vice versa).
- `src/pages/` — one file per screen: auth (login, register, magic-link
  request/verify, accept-a-class-invite), the teacher side (dashboard,
  class detail with levels/lessons/questions/roster/invites), and the
  student side (dashboard with teacher/class discovery, a class's
  level/lesson tree with lock state, the lesson player itself).

Every page talks to the backend documented in
[`backend/README.md`](../backend/README.md#api-surface) and mirrors its two
namespaces: teacher pages call `/api/classes/**`, student pages call
`/api/my/**`.
