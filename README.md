# PulseWorks AI

A task dashboard made with React, Vite, and Zod, with an Express and MongoDB API.

## Get started

1. Copy `.env.example` to `.env`, set `MONGODB_URI`, `JWT_SECRET`, and your server-side Cloudinary credentials.
2. Run `npm install`.
3. Start the API with `npm run dev:server`.
4. Start the dashboard in another terminal with `npm run dev`.

Generate a unique JWT secret with
`node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"`.
The API requires a secret of at least 32 bytes. Register the account that
will be the first administrator, then promote it from the API host with
`npm run promote:admin -- admin@example.com`. Public registration always creates
Member accounts; roles cannot be selected in a registration request.

The Task API uses the same strict field validation as the task form. Workspace
tasks, activity, and chat messages are saved to MongoDB. Authenticated task
changes are broadcast to connected workspace members in real time; chat history
is retained and live messages are sent over Socket.IO.

## API

The API listens on `http://localhost:3000` by default. `CORS_ORIGINS` is a
comma-separated allowlist; requests without an `Origin` header are allowed for
local tools and server-to-server use. Socket.IO connections use the same
allowlist and authenticate with the HttpOnly session cookie. Clients send
`chat:send` with `{ "content": "..." }`; authenticated workspace members receive
`chat:new` and `activity:new` events.

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/activity`
- `GET /api/chat/messages`
- `GET|POST /api/tasks`
- `POST /api/tasks/attachments` (multipart field `file`, images up to 5 MB)
- `GET|PATCH|DELETE /api/tasks/:id`
- `GET /api/users` (Admin only)
- `GET|PATCH|DELETE /api/users/:id`

Authentication uses an eight-hour signed JWT in an HttpOnly cookie. Development
uses `SameSite=Lax`; production uses `Secure` and `SameSite=None` for cross-site
Vercel/Render requests. Passwords are stored as scrypt hashes.
Task, activity, and chat history endpoints require a signed-in user, and only
Admins can access the user directory/profile API. Task and user list endpoints
return at most 100 records, activity returns the latest 50 items, and chat
history returns the latest 100 messages.
Request bodies reject unknown fields, and task attachments are stored as HTTPS
Cloudinary URLs. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET` on the server. Set `VITE_TASK_API_URL` to the API root if
it is not `http://localhost:3000/api`. Existing profile-only records have no
passwords and cannot sign in. A database operator must remove a legacy record
before its email can be registered as an authenticated account.

## Production deployment

### MongoDB Atlas

1. Create a MongoDB Atlas cluster and database user.
2. Add your Render service IP or `0.0.0.0/0` to the Atlas Network Access allowlist.
   Prefer an IP allowlist supported by your Atlas plan.
3. Set `MONGODB_URI` to the Atlas SRV connection string.

### Render backend

1. Connect this repository to Render and use [render.yaml](./render.yaml).
2. Set `CORS_ORIGINS` to the final Vercel HTTPS origin, for example
   `https://pulseworks-ai.vercel.app`. Do not include a trailing slash.
3. Set `MONGODB_URI`, `JWT_SECRET`, and the Cloudinary variables in Render.
4. Deploy with `NODE_ENV=production`; production rejects HTTP CORS origins and
   redirects HTTP requests to HTTPS.

Production auth cookies use `Secure` and `SameSite=None` for cross-site
Vercel/Render requests. `CORS_ORIGINS` is an exact allowlist; HTTP origins are
not permitted. Socket.IO uses the same allowlist and authenticated cookie.

### Vercel frontend

1. Import this repository as a Vite project on Vercel.
2. Set `VITE_TASK_API_URL` to `https://<your-render-service>.onrender.com/api`.
3. Optionally set `VITE_API_BASE_URL` to an HTTPS external API.
4. Deploy. [vercel.json](./vercel.json) provides SPA routing and HSTS.

After both deployments are live, add the Vercel origin to Render's
`CORS_ORIGINS` environment variable and redeploy the backend if it does not
reload environment changes automatically.

## Workspace pages

- **Tasks**: create, search, filter, complete, and sync workspace tasks; optionally attach an image (5 MB maximum) stored in Cloudinary with its URL saved in MongoDB.
- **Activity & chat**: see live task updates, unread notifications, and persistent workspace chat.
- **Analytics**: view task progress and safely loaded activity from a public external API.
- **Settings**: update workspace preferences saved in local storage.

Set `VITE_API_BASE_URL` to an HTTPS API root in `.env` for Analytics. The app
validates JSON responses with Zod, aborts slow or unmounted requests, and shows
loading and error states without exposing API credentials.
