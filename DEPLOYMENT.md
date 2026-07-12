# Deploying to Vercel

This monorepo has three apps that each deploy as a **separate Vercel project**,
all pointing at the same GitHub repo but with a different **Root Directory**:

| App        | Root Directory | Framework (auto-detected) | Config           |
| ---------- | -------------- | ------------------------- | ---------------- |
| Backend    | `backend`      | Other (serverless fn)     | `backend/vercel.json`  |
| Frontend   | `frontend`     | Next.js                   | `frontend/vercel.json` |
| Admin      | `admin`        | Vite                      | `admin/vercel.json`    |

> **Deploy the backend first** so you know its URL, then use that URL in the
> frontend and admin env vars. After the frontend/admin URLs exist, come back and
> set `FRONTEND_URL` / `ADMIN_URL` on the backend and redeploy it (needed for CORS
> and on-demand revalidation).

---

## 1. Backend (`backend`)

Vercel runs the Express app as a single serverless function (`backend/api/index.ts`);
`backend/vercel.json` rewrites every path to it, so the existing `/api/v1/...`
routes work unchanged. No `app.listen()` runs on Vercel.

**Create the project**
1. New Project → import this repo.
2. Set **Root Directory** = `backend`.
3. Framework Preset = **Other** (leave build/install commands as default).

**Environment Variables** (Project → Settings → Environment Variables):

| Key | Value |
| --- | ----- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | your MongoDB Atlas connection string |
| `UPSTASH_REDIS_REST_URL` | from Upstash |
| `UPSTASH_REDIS_REST_TOKEN` | from Upstash |
| `JWT_ACCESS_SECRET` | high-entropy secret |
| `JWT_REFRESH_SECRET` | high-entropy secret |
| `CLOUDINARY_CLOUD_NAME` | from Cloudinary |
| `CLOUDINARY_API_KEY` | from Cloudinary |
| `CLOUDINARY_API_SECRET` | from Cloudinary |
| `GEMINI_API_KEY` | from Google AI Studio |
| `SMTP_EMAIL` | Gmail address |
| `SMTP_PASSWORD` | Gmail app password |
| `DEFAULT_ADMIN_EMAIL` | first-login seed admin email |
| `DEFAULT_ADMIN_PASSWORD` | first-login seed admin password |
| `REVALIDATE_SECRET` | any secret — **must match the frontend's** |
| `FRONTEND_URL` | `https://<your-frontend>.vercel.app` (set after frontend deploy) |
| `ADMIN_URL` | `https://<your-admin>.vercel.app` (set after admin deploy) |

Notes:
- `PORT` is **not** needed on Vercel.
- In **MongoDB Atlas → Network Access**, allow `0.0.0.0/0` (Vercel functions
  don't have a fixed egress IP).
- The API base path is `/api/v1`, so your API URL is
  `https://<your-backend>.vercel.app/api/v1`.

---

## 2. Frontend (`frontend`) — Next.js

**Create the project**
1. New Project → same repo.
2. Set **Root Directory** = `frontend`. Framework auto-detects as **Next.js**.

**Environment Variables:**

| Key | Value |
| --- | ----- |
| `NEXT_PUBLIC_API_URL` | `https://<your-backend>.vercel.app/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-frontend>.vercel.app` |
| `REVALIDATE_SECRET` | same value as the backend's `REVALIDATE_SECRET` |

---

## 3. Admin (`admin`) — Vite + React (SPA)

`admin/vercel.json` builds to `dist` and rewrites all routes to `index.html` so
react-router deep links (e.g. refreshing on `/dashboard`) work.

**Create the project**
1. New Project → same repo.
2. Set **Root Directory** = `admin`. Framework auto-detects as **Vite**.

**Environment Variables:**

| Key | Value |
| --- | ----- |
| `VITE_API_URL` | `https://<your-backend>.vercel.app/api/v1` |

---

## After all three are deployed
1. Set `FRONTEND_URL` and `ADMIN_URL` on the **backend** project to the real
   deployed URLs, then **redeploy the backend** (CORS whitelists those origins,
   and blog/project edits trigger frontend revalidation via `FRONTEND_URL`).
2. Log into the admin with `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD`
   (seeded automatically on first login).

## Notes / gotchas
- **Auth cookies are cross-domain.** In production the refresh-token cookie is
  issued with `SameSite=None; Secure` so it survives requests between the admin
  domain and the API domain. This only works over HTTPS (Vercel is always HTTPS).
- **Monorepo installs.** Each project installs only its own workspace because the
  Root Directory is set to that subfolder. `legacy-peer-deps=true` from the root
  `.npmrc` is respected.
- **Custom domains.** If you later add custom domains, update
  `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, `VITE_API_URL`, `FRONTEND_URL`,
  and `ADMIN_URL` accordingly and redeploy.
