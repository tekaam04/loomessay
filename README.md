# Loom

Loom helps students applying to US colleges plan their supplemental essays: group prompts that ask the same thing, choose which story each school hears, then write each essay once and trim a version for each word limit.

This is iteration 6. The app currently runs on local mock data (the demo student Hiwot Berhe). Supabase, Vercel, Google sign-in and Resend come in later steps.

## Run locally

Needs Node 20 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit and component tests (Vitest)
```

Other scripts:

| Script               | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `npm run build`      | Typecheck and build to `dist/`                       |
| `npm run lint`       | ESLint                                               |
| `npm run format`     | Prettier                                             |
| `npm run typecheck`  | TypeScript only                                      |
| `npm run seed:build` | Regenerate `supabase/seed/*.sql` from `src/lib/mock` |

**Mock user.** In development a **Dev** button (bottom right) flips the mock user between signed out, onboarding, each setup step and setup done, so you can try every route guard. The state is kept in `localStorage`, so reloading keeps it.

**Useful pages:** `/styles` (every token and component state) and `/hello` (Hello World with one row from the data layer).

## Project layout

```
src/app/         routes, layouts, route guard, sidebar, mock user store
src/components/  shared UI (Button, links, Toast, Dialog, SidePanel, chips, setup steps, story pictures)
src/features/    onboarding, schools, promptMap, stories, grid, essays, profile
src/lib/         types, mock data, word limits, time zones, contrast
src/styles/      design tokens (index.css @theme + tokens.ts)
supabase/        migrations (schema + RLS) and seed, not applied yet
api/, emails/    reminder cron and email templates (later steps)
```
