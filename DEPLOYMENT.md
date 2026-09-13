# Deploying Flow

Two pieces to deploy: `flow-backend` (the API) and `flow-project` (the
Angular app). Deploy the backend first — you need its URL before the
frontend's production build will work.

---

## 1. Backend → Render

1. Push `flow-backend/` to its own GitHub repo (or a subfolder of one, with
   Render's "Root Directory" setting pointed at it).
2. On [render.com](https://render.com): **New → Web Service** → connect the
   repo.
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Environment variables**:
     - `NODE_ENV` = `production`
     - `CLIENT_ORIGIN` = the URL your frontend will be deployed at (you can
       set this after step 2 below and redeploy — a chicken-and-egg problem
       with step 2, see note at the end)
3. Deploy. Render gives you a URL like `https://flow-backend-xxxx.onrender.com`.
   Save it — you need it for the frontend.
4. Sanity check it's alive:
   ```bash
   curl -X POST https://flow-backend-xxxx.onrender.com/login \
     -H "Content-Type: application/json" \
     -d '{"email":"fady@example.com","password":"Password@123"}'
   ```
   You should get back an `accessToken` and `user` object.

**Free-tier caveat**: Render's free web services spin down after inactivity
and spin back up (slowly, 30-60s) on the next request. Also, because the
"database" is a JSON file on disk, a redeploy or restart resets it back to
the seeded data — expected for a demo, not something to fix without moving
to a real database.

---

## 2. Frontend → Vercel

1. Edit `src/environments/environment.prod.ts` and set `apiUrl` to your
   Render URL from step 1:
   ```ts
   export const environment = {
     production: true,
     apiUrl: 'https://flow-backend-xxxx.onrender.com',
   };
   ```
   This is baked into the build at compile time — if the backend URL ever
   changes, you rebuild and redeploy the frontend, there's no runtime env
   var for this on the frontend side.
2. Commit that change, push `flow-project/` to its own GitHub repo.
3. On [vercel.com](https://vercel.com): **New Project** → import the repo.
   Vercel will pick up the included `vercel.json`, which:
   - runs `ng build --configuration production`
   - serves `dist/flowProject/browser` as a static site
   - rewrites all paths to `index.html` so Angular's client-side router
     handles routes like `/dashboard` or `/project/abc123` directly (without
     this, refreshing on any route but `/` would 404)
4. Deploy. Vercel gives you a URL like `https://flow-xxxx.vercel.app`.
5. Go back to Render and set `CLIENT_ORIGIN` to that exact URL, then trigger
   a redeploy of the backend. This closes the loop: the backend's CORS
   allow-list needs to know your frontend's real domain.

---

## Note on SSR

This build deploys the app as a **static single-page app** — the SSR server
bundle (`dist/flowProject/server/`) is built but not used, since Vercel's
static hosting is simpler and free, and this is a portfolio project behind a
login wall where SEO doesn't matter much.

If you want actual server-side rendering (faster first paint, real SEO),
deploy `dist/flowProject/server/server.mjs` as a Node service instead (same
kind of setup as the backend — Render, Railway, etc., with `node
dist/flowProject/server/server.mjs` as the start command). That's a bigger
lift than this guide covers and not necessary for a portfolio piece.

---

## Post-deploy checklist

- [ ] Backend `/login` responds with a real token (curl check above)
- [ ] Frontend loads at its Vercel URL
- [ ] Logging in with a seeded demo user works end-to-end
- [ ] Refreshing the page on `/dashboard` or `/projects` doesn't 404
- [ ] Opening the deployed frontend in an incognito window and trying to
      hit `/dashboard` without logging in redirects to `/login`
- [ ] CORS is locked to your actual frontend domain, not `*`
