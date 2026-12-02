# Blume Petals — admin dashboard (blume-admin)

Staff dashboard for Blume Petals. Staff use it to manage:

- orders, customers and reviews
- products, flowers, categories, occasions and templates
- promo codes
- delivery/pickup and countries/cities
- website content, store settings and notifications
- roles and permissions
- reports

The dashboard is bilingual (Arabic / English, via `next-intl`).

This app has no database of its own. Everything goes through the Laravel backend at `NEXT_PUBLIC_API_URL`, either directly or through the `/api/proxy/*` route. Related repos:

- **blume-web**: the customer storefront
- **Laravel backend**: the API at https://api.blumepetals.com

## Stack

- Next.js 16 (App Router) + React 19, TypeScript, Tailwind CSS 4
- Tiptap (rich text), Recharts (charts), dnd-kit (drag-and-drop ordering), Leaflet (maps)
- Firebase Cloud Messaging for push notifications

Login is token-based against the Laravel API; the token is stored in the `token` cookie. There is no next-auth in this app.

> Next.js 16 differs from older versions in its APIs and conventions (`proxy.ts` replaces `middleware.ts`, for example). Read the guides in `node_modules/next/dist/docs/` before changing framework-level code. See `AGENTS.md`.

## Requirements

- **Node.js 20.x** (same as blume-web)
- npm (a `package-lock.json` is committed; use `npm ci`)

## Setup

```bash
npm ci
cp .env.example .env.local   # then fill in the values
npm run dev
```

`npm run dev` serves on **https://localhost:3000** with a self-signed certificate (`--experimental-https`; generated into the git-ignored `certificates/` folder). To run it next to blume-web, use another port: `npm run dev -- -p 3001`.

If `NEXT_PUBLIC_API_URL` points at production, every change you make in the dashboard is real.

## Environment variables

Every variable is listed with a comment in [`.env.example`](.env.example).

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | **Yes** | Laravel API origin, no trailing `/api`. |
| `APP_URL` | Production | Public origin of the dashboard, used for the logout redirect. It is deliberately not derived from the request, because behind Passenger the request can resolve to `localhost`. |
| `NEXT_PUBLIC_FIREBASE_*` (7) | For push | The app runs without them; notifications don't. |

`NEXT_PUBLIC_*` variables are inlined at **build time**. Set them before `npm run build`, and rebuild after changing one.

The Firebase config is also hardcoded in `public/firebase-messaging-sw.js` (the service worker can't read env vars). If you change Firebase projects, update both places.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (HTTPS, port 3000) |
| `npm run build` | Production build into `.next/` |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Deployment (cPanel / Phusion Passenger)

Deployment works like blume-web: a Node.js app under **Phusion Passenger** on cPanel, behind **Cloudflare**.

1. In cPanel → **Setup Node.js App**, create (or open) the application: Node **20.x**, mode **Production**, application root = this repo's checkout, application URL = the dashboard's domain.
2. Add every variable from `.env.example` under the app's **Environment variables** (or in a `.env.production` / `.env.local` file in the application root; it must never be committed).
3. From the app's virtual-env shell (the `source …/activate` command cPanel shows):
   ```bash
   git pull
   npm ci
   npm run build
   ```
4. Restart the app (the **Restart** button, or `touch tmp/restart.txt` in the application root).

> **TODO (needs hosting access to confirm):** the dashboard's production domain, the **startup file** configured in cPanel, and whether the build runs on the server or is uploaded. Record them here once confirmed.

Notes:

- Server actions accept bodies up to **3 MB** (`next.config.ts`), because image forms can send two 1 MB images in one call. If you raise the image limit, raise this too.
- Remote images are only allowed from `api.blumepetals.com` (`next.config.ts`).
