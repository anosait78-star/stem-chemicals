# STEM Chemicals website

Next.js + Payload CMS + PostgreSQL. The full plan is in `../PLAN.md`, the design reference is `../index.html`,
the guide for people who use the panel is `../PANEL-GUIDE.md`, and the server is in `deploy/README.md`.

## Run it

Needs pnpm 10 and Docker Desktop running. pnpm downloads the right Node version by itself.

```powershell
pnpm install
Copy-Item .env.example .env   # first time only, then fill in PAYLOAD_SECRET
pnpm db:up
pnpm dev
```

| What | Where |
|---|---|
| Website | http://localhost:30000 |
| Admin panel | http://localhost:30000/admin |
| Test email inbox (Mailpit) | http://localhost:18025 |
| PostgreSQL | 127.0.0.1:15432 |

The first visit to `/admin` asks you to create the first user.

## Commands

| Command | What it does |
|---|---|
| `pnpm build` | Production build |
| `pnpm typecheck` / `pnpm lint` | Code checks |
| `pnpm test:int` | Unit and integration tests (needs `pnpm db:up`; uses its own `stem_test` database) |
| `pnpm test:e2e` | Browser tests on desktop and phone, in the installed Google Chrome. `E2E_BASE_URL` points them at a running copy |
| `pnpm audit --prod` | Known security problems in the libraries. Run it every month |
| `pnpm generate:types` | Run after changing collections |
| `pnpm seed` | Load the prototype content. Safe to repeat: never changes existing content |
| `pnpm db:down` | Stop the database. Data is kept |

## Roles

| Role | Can do |
|---|---|
| Admin | Everything. The first account created is always an admin |
| Sales | Applications, messages, distributors and private documents |
| Agronomist | Writes drafts of crops, deficiencies and posts. Only admins publish |

Prototype content is marked as **demo data** in the panel. Nothing marked demo may remain at launch.

## Forms

`POST /api/forms/application | contact | quote` is the only way in from outside. It checks the origin, the size, a limit of
10 tries per address every 10 minutes, a hidden trap field, the rules in `src/lib/forms.ts` (shared with the browser) and
Cloudflare Turnstile. Emails go to "Email that receives requests" in Site settings. Locally they land in Mailpit.

Accepting an application creates a hidden distributor. Sales set its place on the map, then make it visible.

## Search engines

Google is kept out (robots.txt and noindex) unless the site is **built** with `SITE_INDEXABLE=true`, so demo content never gets
listed. Page titles come from the `seo` texts in `src/i18n/messages`, and the SEO fields in the panel override them.
The Search Console code and the Google Analytics ID are in the panel, under Site settings > Google.

To test what the live site sends: `SITE_INDEXABLE=true` for both `pnpm build` and `pnpm test:e2e`.

## When you change collections

`pnpm dev` updates the local database by itself. If it asks whether a column was created or renamed, answer in the terminal.
The live server uses migrations instead, which run when it starts. When your change is done, create one and commit it:
`pnpm payload migrate:create some-name`.
