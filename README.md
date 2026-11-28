# Loom

Loom helps students applying to US colleges plan their supplemental essays: group prompts that ask the same thing, choose which story each school hears, then write each essay once and trim a version for each word limit.

This is iteration 6. Sign-in, profiles, setup progress and `/hello` use Supabase; most feature pages still read the local mock of the demo student (Hiwot Berhe). Hosted on Vercel at https://loomessay.app; email through Resend.

## Run locally

Needs Node 20 or newer, and `.env.local` from Vercel (`npx vercel env pull .env.local`).

```bash
npm install
npm run dev      # http://localhost:5173 (also serves api/* locally)
npm test         # unit and component tests (Vitest, never touch Supabase)
```

Other scripts:

| Script                | What it does                                           |
| --------------------- | ------------------------------------------------------ |
| `npm run build`       | Typecheck and build to `dist/`                         |
| `npm run lint`        | ESLint                                                 |
| `npm run format`      | Prettier                                               |
| `npm run typecheck`   | TypeScript only                                        |
| `npm run seed:build`  | Regenerate `supabase/seed/*.sql` from `src/lib/mock`   |
| `npm run db:push`     | Apply `supabase/migrations` to the Supabase project    |
| `npm run db:seed`     | Seed schools, prompts and the demo student             |
| `npm run db:test-rls` | Check row level security (rolled back, leaves no rows) |

Only `VITE_` variables reach the browser. The service role key and `RESEND_API_KEY` are read only in `api/` and `scripts/`.

**Dev panel.** In development a **Dev** button (bottom right) flips the signed-in user's onboarding and setup state (saved to Supabase), so you can try every route guard.

**Useful pages:** `/styles` (every token and component state) and `/hello` (Hello World with one row from the data layer).

## Project layout

```
src/app/         routes, layouts, route guard, sidebar, user store (Supabase Auth)
src/components/  shared UI (Button, links, Toast, Dialog, SidePanel, chips, setup steps, story pictures)
src/features/    onboarding, schools, promptMap, stories, grid, essays, profile
src/lib/         types, mock data, word limits, time zones, contrast
src/styles/      design tokens (index.css @theme + tokens.ts)
supabase/        migrations (schema, RLS, new-user trigger, storage bucket) and seed
api/             Vercel functions: cron/reminders (daily, dry run), reminders/test
emails/          React Email templates
scripts/         db seed and RLS check (server-side, service role)
```
