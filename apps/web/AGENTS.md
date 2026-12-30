# Taskflow — AGENTS.md

## Tech Stack

- **Framework:** React 19 + TypeScript 6 (strict mode)
- **Bundler:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` plugin) + `tailwind-variants`
- **State:** Zustand v5 (client state), TanStack React Query v5 (server state)
- **Routing:** React Router v7 (`createBrowserRouter`)
- **HTTP:** native `fetch` via `request<T>()` in `src/lib/api-client.ts`
- **Icons:** Lucide React for the interface; project icons come from Phosphor (`pnpm --filter web icons` regenerates them)
- **Formatting:** Prettier, **no semicolons**, single quotes
- **Linting:** ESLint flat config with `typescript-eslint`

## Build / Lint / Format Commands

```bash
pnpm --filter web dev        # Start Vite dev server (or `pnpm dev` at the root for everything)
pnpm --filter web build      # Type-check + production build (tsc && vite build)
pnpm --filter web lint       # ESLint check
pnpm --filter web format     # Prettier format
pnpm --filter web preview    # Preview production build
```

There are **no tests** in this project (no test runner configured).

This app lives in the `apps/web` folder of the TaskFlow monorepo. Types and constants shared with the API
(`Project`, `ProjectStatus`, `Priority`, `User`, `PROJECT_STATUSES`, `PRIORITIES`...) come from
`@taskflow/contracts` (`packages/contracts`): import them from there, never redeclare them here.

## Project Structure

Feature-based (bulletproof-react style): each domain owns its pages, components, state and API access.
`components/` only holds what is shared across features.

```
src/
  features/
    <domain>/
      <Page>.tsx       # route pages (lazy-loaded in router.tsx)
      api.ts           # the domain's API in one file: query keys, fetchers and React Query hooks
      components/      # components used only by this domain
      store/           # domain client state (Zustand), e.g. board/store/useBoardStore.ts
      types/ utils/ constants/
    auth/              # LoginPage, RegisterPage, AuthProvider, login/refresh/check-email
    projects/          # projects list, project card, get/update project
    board/             # ProjectBoardPage (kanban), columns/cards queries, board store
    overview/ tasks/ calendar/ timeline/ team/
  components/          # shared only: ui/ (shadcn + LoadingSpinner, ApiErrorState), common/, icons/, sidebar/
  lib/
    api-client.ts      # request() fetch wrapper + ApiError (generic, no domain knowledge)
    date/ utils.ts
  stores/              # global client state: useAuthStore (session), useSidebarStore
  hooks/               # shared hooks only (use-mobile from shadcn)
  App.tsx              # Root layout component
  main.tsx             # Entry point (router, providers)
  style.css            # Tailwind imports + custom theme tokens
```

## Code Style Guidelines

### Imports

- **No semicolons** at end of lines.
- Single quotes for all import paths.
- Use `type` keyword for type-only imports: `import type { Foo } from './bar'`.
- Group imports: React → third-party → local (no blank line separation).
- Destructure icons from `lucide-react` as named imports.
- Prefer default export for the **primary** component in a file; named exports for secondary ones.

### Formatting (Prettier enforced)

- `semi: false` — no semicolons
- `singleQuote: true`
- `tabWidth: 2`
- `trailingComma: 'es5'`
- `printWidth: 100`

### TypeScript

- `verbatimModuleSyntax: true` — must use `import type` for type-only imports.
- `noUnusedLocals` / `noUnusedParameters` — no unused vars allowed.
- Explicit `interface` over `type` for object shapes.
- Prefer inline type annotations for function parameters rather than standalone type aliases when the type is simple.
- Use `ReactNode` from React for children typings: `import { type ReactNode } from 'react'`.
- ESLint rules: `no-unused-vars` off, `no-explicit-any` off (permissive config).

### Component Patterns

- Prefer `export default function ComponentName({ ... }: Props)` — function declarations, no arrow functions.
- Props interface named `ComponentNameProps` (or inline destructured).
- One component per file (exceptions: small helpers colocated like `EmailPage` + `PasswordPage` in `LoginPage.tsx`).
- Local state with `useState`, server state with React Query, global state with Zustand.
- **No comments** in code unless absolutely necessary for complex logic (project convention).
- Use `className` with Tailwind exclusively — no CSS modules or styled-components.

### Styling

- Tailwind CSS v4 with `@theme` directive in `style.css` for custom tokens.
- Custom colors: `background` (oklch(0.145 0 0)), `secondary` (#0d0d0d), `foreground` (#fff), `border` (#1e1e1e), `hover` (#1a1a1a).
- Use `tailwind-variants` (`tv()`) for reusable variant-based classes (see `typograph.ts`).
- Prefer inline `style={{}}` for dynamic colors/props that can't be expressed with Tailwind classes.
- Hex colors in strings with lowercase (e.g. `#ff3b30`).

### API Layer

- **Native `fetch`** wrapped by `request<T>(path, { method, body, params })` in `src/lib/api-client.ts`. No HTTP library.
- `request` always sends `credentials: 'include'` (refresh token cookie is httpOnly, API is on another origin), attaches `Authorization: Bearer <token>` from the Zustand store, serializes `body` as JSON and builds query strings from `params`.
- Non-2xx responses throw `ApiError` (`status`, `data`), so React Query `onError` fires. Never call `fetch` directly from services.
- On a 401, `request` renews the session (`/auth/refresh`) and repeats the call once. If the renewal fails, the original 401 is thrown and the store is left untouched, so unsaved text stays on screen.
- **Fetchers** are plain functions in `src/features/<domain>/api.ts` that return `request<T>(...)` (e.g. `getProjects()`, `refreshToken()`). No service classes.
- Pass the fetcher by reference (`queryFn: getProjects`); never repeat the URL inline in the hook. Use an arrow only to bind arguments (`queryFn: () => getColumns(projectId)`).
- One `api.ts` per domain keeps things light; split into an `api/` folder only when the file passes ~200 lines or 6–7 operations.

### React Query

- Each `features/<domain>/api.ts` exports the fetchers and their hooks (`useProjects`, `useUpdateProject`) wrapping `useQuery`/`useMutation`.
- Query keys come from the key factory at the top of the same `api.ts` (`projectKeys.all`, `boardKeys.columns(projectId)`); use them in queries, `setQueryData` and invalidations.
- Pass route data (e.g. `projectId` from `useParams`) as hook arguments; do not mirror it in Zustand.
- Use `staleTime: 1000 * 60 * 10` (10 min) for data that rarely changes.
- Prefer `onSuccess` / `onError` callbacks in mutation hooks for side effects.

### State Management (Zustand)

- Stores in `src/stores/` using `create<Interface>()((set) => ({ ... }))`.
- **Board store** uses a Redux-style `dispatch(action)` pattern for complex state transitions.
- Access store outside React (e.g. in `lib/api-client.ts`) via `useAuthStore.getState()` (not the hook).

### Error Handling

- Services don't catch errors; `ApiError` propagates to React Query.
- Mutation errors handled via `onError` callback in the consuming component.
- No global error boundaries currently implemented.
- `console.log` allowed but triggers ESLint `no-console` warning.

### Naming Conventions

- **Files:** `PascalCase.tsx` for components, `camelCase.ts` for hooks/services/stores.
- **Functions:** `camelCase` for utilities, `PascalCase` for components.
- **Interfaces:** `PascalCase` (e.g. `CardProps`, `AuthState`).
- **Types:** `PascalCase` (e.g. `Priority`, `BoardAction`).
- **CSS classes:** Tailwind utility classes only (no custom class names in project files).

### Routing

- React Router v7 with `createBrowserRouter`.
- `ProtectedRoute` wrapper checks `isAuthenticated` from auth store.
- Path `'/Login'` (capital L) for login page; `'/'` for main app.

## Common Gotchas

- `AuthProvider` wraps `RouterProvider` — the router is inside the auth context, so any navigation must happen inside providers.
- `fetch` does not reject on 4xx/5xx; `request` throws `ApiError` on `!response.ok`. Keep it that way or mutations will report success on failures.
- `/auth/*` routes are excluded from the 401 retry in `request` to prevent infinite loops.
- When adding Tailwind classes, make sure they exist in the v4 default theme or are defined in `@theme` in `style.css`.
