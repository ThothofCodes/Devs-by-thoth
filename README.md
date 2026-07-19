# Devs by Thoth

Thoth Of Codes' portfolio and services site — case studies and a "hire
me" pitch for dev work, plus a separate paperwork/design services desk.
Built per `Devs by Thoth — Qoder Build Blueprint`, hand-built outside
Qoder for the first pass (see **What hasn't been verified**, below,
before trusting any of this as working code).

## Structure

```
apps/
  web/     Next.js 16 (App Router) — the public site + /admin + API routes
packages/
  config-typescript/   shared strict tsconfig bases
  config-eslint/       shared ESLint 9 flat-config base
  ui/                  currently empty — see note below
.qoder/
  rules/rules.md       project rules Qoder reads automatically
  specs/                one file per Quest — the actual source of truth
                        for what's built, what's decided, and what's left
```

`packages/ui` is scaffolded in the blueprint's structure but intentionally
left empty — every UI component so far lives in `apps/web/components`
since there's only one consumer. Worth extracting once there's a second
app that needs the same components.

**Read `.qoder/specs/*.md` before making changes.** Each one documents
not just what got built but *why* — architecture decisions the original
blueprint left open, assumptions made where a request was ambiguous, and
known gaps. That context doesn't live anywhere else.

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` in `apps/web` and fill in real values. Generate secrets with:

```bash
# AUTH_SECRET:
npx auth secret
```

You'll need a MongoDB Atlas connection string (`MONGODB_URI`) in `apps/web/.env`.

**Bootstrap the admin account** (there's no public sign-up route by
design):

```bash
cd apps/web
MONGODB_URI=... ADMIN_EMAIL=you@example.com ADMIN_INITIAL_PASSWORD=... npm run seed:admin
```

Then run the dev server:

```bash
cd apps/web
npm run dev
```

`apps/web` on `:3000`. First admin sign-in at `/admin/login`.

## What's built vs what's on the roadmap

Done: Foundation Scroll, Gatekeeper (auth + session-based JWT), The Petitioner's Desk (services catalog + request flow). Not started: Hall of Records,
Keeper of the Archive (partially — see that spec for what's already
inherited from the other two), Oracle Engine, Final Inscription. `/work`
and `/blog` are placeholder pages until the first two of those land.
Full detail, including deliberate scope cuts, is in `.qoder/specs/`.

## Testing

```bash
cd apps/web
npm run test
```

Tests use Node's built-in test runner (`node --test`) and native
TypeScript stripping — no test framework dependency. Covers
`lib/auth.config.ts` and `lib/rate-limit.ts`: real execution of the
actual production files. That's still on you to run once you have network access —
see below.

## What hasn't been verified

This was built in a sandboxed environment with no network access —
`npm install` was never run, so most of this has never been compiled or
executed inside the actual Next.js app. Concretely, that means:

- No guarantee every import resolves or every type checks. Run
  `npm run typecheck` and `npm run lint` (via Turborepo, from the repo
  root) before trusting this as a clean baseline, and expect to fix a
  handful of small things.
- Auth.js v5 (`next-auth`, pinned to the `beta` dist-tag) is itself
  still in beta upstream — the Credentials pattern in `lib/auth.ts` is
  grounded in current docs as of this writing, but that API has moved
  before and could again.
- Nothing has been deployed or run against a real MongoDB Atlas
  cluster, so query behavior, index needs, and connection handling
  under load are all unverified.
- The in-memory rate limiter (`apps/web/lib/rate-limit.ts`) works for a
  single process but won't hold a hard limit across multiple serverless
  instances on Vercel — noted in code, flagged again here because it's
  easy to miss.
- No real end-to-end login → dashboard run has happened, in a browser,
  against a real server. The pieces are unit-tested; the whole request
  lifecycle isn't. Run it for real before trusting it in production.

None of this means it's wrong — it means "unit-tested and reviewed,
never run as a whole app" is the actual current state, which is exactly
the standard the blueprint's own Rules file asks for regardless of
which mode (or, here, which non-Qoder assistant) produced a given diff.

## Deployment

Per the architecture: `apps/web` → Vercel, MongoDB → Atlas. `.github/workflows/ci.yml` has the
pipeline; branch protection on `main` should require `build-test` green
plus one manual approval, per `.qoder/specs` and the blueprint's CI/CD
section — that manual approval is the actual checkpoint, not the CI run
alone.

## License

Code is MIT (`LICENSE`). Site content and the "Devs by Thoth" name/brand
are not — see the footer on every page.
