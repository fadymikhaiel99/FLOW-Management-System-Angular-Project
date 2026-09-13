# Flow — Project & Task Management

A project/task management app built with Angular 21 (standalone components,
SSR, zoneless change detection). Login, register, dashboard with charts,
projects, and tasks, backed by a self-hosted API.

**This app needs its backend running to do anything useful** — see
[`flow-backend`](../flow-backend) (a sibling project). Nothing here works
without it: there's no third-party API or hosted service to fall back on.

## Setup

```bash
npm install
```

Point the app at your backend by editing:
- `src/environments/environment.ts` — used for `ng serve` (defaults to
  `http://localhost:3000`)
- `src/environments/environment.prod.ts` — used for production builds
  (`ng build --configuration production`). Set this to wherever you deploy
  `flow-backend`.

## Running locally

You need both pieces running:

```bash
# terminal 1
cd ../flow-backend && npm run dev

# terminal 2
cd flow-project && ng serve
```

Then open `http://localhost:4200`. Log in with one of the seeded demo users
(see `flow-backend/README.md` for credentials), or register a new account.

## Architecture notes

- **Zoneless change detection** — this app has no `zone.js`. Reactive lists
  (`tasks$`, `projects$`) work via the `async` pipe, which is zoneless-safe
  on its own. Any state you update from inside an RxJS `subscribe()`
  callback (loading flags, error messages, etc.) needs to be a `signal()`,
  not a plain property — plain properties won't trigger a re-render outside
  of a DOM event Angular's own renderer is watching.
- **Auth**: JWT stored in `localStorage`, attached to every request by
  `core/interceptors/auth-interceptor.ts`. A `401` anywhere triggers an
  automatic logout + redirect to `/login`.
- **Ownership**: every project/task belongs to the logged-in user via a
  `userId` field, enforced server-side (see `flow-backend/README.md` for the
  one real quirk in how that's enforced on list endpoints).
- **Route guards**: the entire authenticated section (`dashboard`,
  `projects`, `project/:id`, `tasks`) sits behind one `canActivate` on the
  parent route, so there's a single place that enforces "must be logged in,"
  not one guard per route to keep in sync.

## Building for production

```bash
ng build --configuration production
```

Output goes to `dist/flowProject/`. This includes both a browser bundle and
an SSR server bundle (`dist/flowProject/server/server.mjs`) since this
project has SSR enabled — deploy accordingly (e.g. a Node host, not a purely
static one, if you want SSR; a static host works fine too if you're okay
with client-side rendering only).

## Testing

```bash
ng test          # unit tests (Vitest)
```

There's no committed e2e suite in this repo. During development, an ad hoc
Puppeteer smoke test was used to verify the full login → CRUD → logout flow
against a live backend instance — worth setting up something similar
(Playwright, Cypress) if you keep building this out.
