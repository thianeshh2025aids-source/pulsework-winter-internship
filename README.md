# PulseWorks AI

A task dashboard made with React, Vite, and Zod, with an Express and MongoDB API.

## Get started

1. Copy `.env.example` to `.env` and set `MONGODB_URI` for your MongoDB instance.
2. Run `npm install`.
3. Start the API with `npm run dev:server`.
4. Start the dashboard in another terminal with `npm run dev`.

The Task API uses the same strict field validation as the task form. The existing
dashboard continues to store tasks in local storage; the API is available for
clients that call it directly.

## API

The API listens on `http://localhost:3000` by default. `CORS_ORIGINS` is a
comma-separated allowlist; requests without an `Origin` header are allowed for
local tools and server-to-server use.

- `GET /api/health`
- `GET|POST /api/tasks`
- `GET|PATCH|DELETE /api/tasks/:id`
- `GET|POST /api/users`
- `GET|PATCH|DELETE /api/users/:id`

Task and user list endpoints return at most 100 records. Request bodies reject
unknown fields, and responses contain only the documented public fields. The
User API is a basic profile CRUD API, not an authentication system; add
authentication and authorization before exposing it beyond a trusted local
environment.

## Workspace pages

- **Tasks**: create, search, filter, complete, and persist tasks in local storage.
- **Analytics**: view task progress and safely loaded activity from a public external API.
- **Settings**: update workspace preferences saved in local storage.

Set `VITE_API_BASE_URL` to an HTTPS API root in `.env` for Analytics. The app
validates JSON responses with Zod, aborts slow or unmounted requests, and shows
loading and error states without exposing API credentials.
