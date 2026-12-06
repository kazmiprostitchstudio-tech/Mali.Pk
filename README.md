# Mali.pk

Mali.pk connects customers with gardeners, plant doctors, nursery vendors, and a gardening community.

## Application layout

- `frontend/`: React 19, Vite, React Router, and Socket.IO client.
- `backend/`: standalone Express API, MongoDB/Mongoose models, JWT authentication, and Socket.IO.

The existing root-level Vite prototype is retained to avoid overwriting it; use `frontend/` for the separated frontend/backend setup documented here.

## Requirements

- Node.js 20.19+ (Vite 8 requirement)
- MongoDB Atlas connection string
- Cloudinary credentials for provider document/photo uploads
- SMTP credentials for password reset and provider account setup emails

## Local setup (PowerShell)

Install dependencies and create environment files:

```powershell
npm --prefix frontend install
npm --prefix backend install
Copy-Item frontend\.env.example frontend\.env
Copy-Item backend\.env.example backend\.env
```

Set `MONGO_URI`, distinct random `JWT_SECRET` and `JWT_REFRESH_SECRET` values (at least 32 characters), and Cloudinary/SMTP settings in `backend\.env`. Do not commit environment files.

Set `CLIENT_URL=http://localhost:5173` in `backend\.env`. If Vite selects a different port, add that exact origin to the comma-separated `CLIENT_URL` value. The frontend defaults to the Vite `/api/v1` proxy; `VITE_API_URL` can instead point to a deployed API.

Run the API and frontend in separate terminals:

```powershell
npm --prefix backend run dev
npm --prefix frontend run dev
```

The API health check is `http://localhost:5000/health`. MongoDB Atlas is required for transactional order placement.

## First administrator

Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` (at least 12 characters) in `backend\.env`, then run:

```powershell
npm --prefix backend run seed
```

The seed command creates an administrator only when one does not already exist. Provider application approvals and dashboard access are managed through `/api/v1/admin`; SMTP must be configured before approving an application that needs a new account.

## Main API groups

- `/api/v1/auth`: registration, sign-in/out, token refresh, profile, and password reset.
- `/api/v1/products`, `/api/v1/orders`: vendor catalog, wishlist, and stock-checked cash-on-delivery orders.
- `/api/v1/services`, `/api/v1/bookings`: professional directory, provider applications, contact, and service requests.
- `/api/v1/posts`, `/api/v1/messages`, `/api/v1/notifications`: community feed, chat, and notifications.
- `/api/v1/admin`: platform overview, provider review, complaints, and contact messages.

Socket.IO authenticates with short-lived access tokens and emits messages and notifications to user rooms. For a cross-site production frontend/API, use HTTPS and configure `COOKIE_SAME_SITE=none`; keep the CORS `CLIENT_URL` allowlist restricted to trusted frontend origins.

## Deploy as one Render Web Service

The root [render.yaml](./render.yaml) defines one Render web service. Create a Render Blueprint from this repository; it builds `frontend/` into `frontend/dist`, then starts `backend/server.js`. Express serves the built app and API, while Socket.IO shares the same host. The frontend uses native `fetch` (not Axios) with a relative `/api/v1` URL by default; leave `VITE_API_URL` unset for this deployment.

Provide the MongoDB Atlas `MONGO_URI` when Render prompts for it. Render generates separate JWT secrets and automatically allows its public `RENDER_EXTERNAL_URL` for same-origin API and Socket.IO connections and email links. Set `CLIENT_URL` only when overriding the site URL or allowing additional trusted frontend origins. Configure Cloudinary and SMTP variables if uploads and email features are needed. Render uses `/health` for the service health check.

## Deploy to Vercel

Import the repository with its root as the project root. [vercel.json](./vercel.json) defines the `mali-pk` Vite service at `./` and the `mali-pk-backend` Express service at `backend/`; `/api/*` routes to Express and other paths route to the frontend's SPA fallback. Both services share one Vercel project and domain. Leave `VITE_API_URL` unset so the frontend uses its same-origin `/api/v1` URL. Add `MONGO_URI`, `JWT_SECRET`, and `JWT_REFRESH_SECRET` in Vercel project environment variables; use distinct secrets of at least 32 characters. Set `CLIENT_URL` to the canonical production URL for password-reset and provider setup emails. Vercel's `VERCEL_URL` is used as a fallback origin.

Vercel's serverless runtime does not provide persistent Socket.IO connections. The backend disables its socket server on Vercel, and chat falls back to REST message sends plus periodic message refresh when a WebSocket connection is unavailable. Cloudinary and SMTP remain optional external services for uploads and email. The Render-specific [render.yaml](./render.yaml) is separate; Vercel uses `vercel.json`.

## Validation

```powershell
npm run build
npm start
npm --prefix frontend run lint
npm --prefix backend test
```
