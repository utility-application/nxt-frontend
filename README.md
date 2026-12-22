# Gbam frontend

Next.js app for Gbam: a wallet for airtime, data, electricity and cable TV payments. It talks to the Django API in `../Backend`.

## Commands

npm is the package manager.

- `npm run dev` - dev server on http://localhost:3000
- `npm run build` / `npm start` - production build and serve
- `npm run typecheck` - route types and `tsc --noEmit`
- `npm run lint` - ESLint
- `npm run format` - Prettier (120 columns, sorted imports); `npm run format:check` in CI

## Environment

`.env.local`:

- `BACKEND_URL` - Django base URL, default `http://127.0.0.1:8000`
- `ENABLE_MOCK_CHECKOUT` - `true` turns on the test checkout outside production
- `PAYMENT_WEBHOOK_SECRET` - must match the backend's, for the test checkout

## Structure

```
src/
  app/              routes; (auth) and (app) route groups
  components/       feature components, PascalCase, default exports
    forms/          purchase, funding and auth forms
    ui/             Button, Card, Field, Choices, Alert, Callout, SummaryList, Skeleton
  content/          static data: networks, providers, limits, bill services
  hooks/            usePurchaseFlow
  lib/              server actions, API client, formatting, utils (cn)
  styles/           index.css (tokens), theme.ts (the only hex colours in TS)
  proxy.ts          session refresh and auth redirects
```

## Design system

- Colours are CSS variables in `src/styles/index.css`, with a light set and a dark set selected by `data-theme` on `<html>`. Use the token classes (`bg-surface`, `text-muted`, `bg-brand`, `text-accent`). Hex in a component is a lint error.
- Type scale: `text-label`, `text-small`, `text-body`, `text-lead`, `text-title`, `text-figure`, `text-display`.
- Radii: actions are pills (`rounded-full`), inputs and choice tiles use `rounded-control`, surfaces use `rounded-card`, hero sheets use `rounded-b-sheet`.
- Icons come from `lucide-react`, always `aria-hidden` next to visible text.
- The theme is read from `localStorage`, falling back to the system setting, by an inline script before first paint. `ThemeToggle` switches it.

## Conventions

- Server components by default; client components only where there is state or browser APIs.
- Purchase forms use `usePurchaseFlow` for steps, the idempotency key, pending state and errors.
- Money is in kobo everywhere except what the user types, which is whole naira.
- Build class names with `cn()` from `@/lib/utils`.
