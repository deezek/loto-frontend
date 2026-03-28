# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # Dev server at localhost:4200
npm run build      # Production build
npm test           # Run all tests (Karma/Jasmine)
npm run serve:ssr:loto-frontend  # SSR server
```

Run a single test file by passing the spec path:
```bash
npx karma start --single-run --include="**/auth.spec.ts"
```

## Architecture

**Angular 21** app using standalone components (no NgModules), Angular signals, and `@ngrx/signals` for state management. SSR is enabled via Express.

### Routing

```
/login    → Login (standalone, no layout)
''        → Layout (header wrapper) — protected by authGuard
  └── /home  → HomePage
**        → redirect to ''
```

The `Layout` component wraps authenticated routes; unauthenticated routes (login) render without it.
All routes under `Layout` are protected by `authGuard` (`src/app/core/guards/auth.guard.ts`).

### State Management

`JeuStore` (`src/app/shared/stores/jeu.store.ts`) is the primary NgRx signal store. It holds the list of lottery games (`Jeu[]`), selection state, loading, and error. It calls `JeuService` which talks to `environment.apiUrl`.

### Auth

`AuthService` (`src/app/core/services/auth.ts`) stores a JWT in `localStorage` and exposes user state as a signal. Login POSTs to `environment.apiUrl/auth/login`.

All `localStorage` accesses are guarded with `isPlatformBrowser()` for SSR compatibility — never call `localStorage` directly without this check.

### HTTP Interceptor

`authInterceptor` (`src/app/core/interceptors/auth.interceptor.ts`) automatically adds the `Authorization: Bearer <token>` header to every outgoing HTTP request. Registered in `app.config.ts` via `withInterceptors([authInterceptor])`.

### Auth Guard

`authGuard` (`src/app/core/guards/auth.guard.ts`) protects routes under `Layout`. On the server (SSR), it returns `true` unconditionally to avoid `localStorage` errors — the browser re-executes the guard client-side. On the browser, it checks `localStorage` for the token; if absent, redirects to `/login`.

### Environments

API base URL is configured per environment — never hardcode API URLs:

| File | Used when |
|---|---|
| `src/environments/environment.ts` | `npm start` (dev) |
| `src/environments/environment.prod.ts` | `ng build` (prod) |

`angular.json` has `fileReplacements` configured to swap the file automatically at build time.

### Key Patterns

- All components are `standalone: true`; use `inject()` for DI
- New Angular control flow syntax: `@if`, `@for`, `@else`
- Signals for local component state; `@ngrx/signals` for shared state
- HTTP calls use `firstValueFrom()` to convert Observables to Promises
- Strict TypeScript (`strict: true`, `strictTemplates: true`)
- Prettier configured: 100-char line width, single quotes
- Always use `isPlatformBrowser(PLATFORM_ID)` before accessing browser-only APIs (`localStorage`, `window`, `document`)
