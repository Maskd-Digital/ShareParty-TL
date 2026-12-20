# ShareParty Toy Passport

A standalone site that shows a toy's journey between families. Scan the lid QR code, log the toy with its Toy ID, leave a message, and pass it on. Staff approve every message before it is public. Built by Mask'd Studio. See `CLAUDE.md` for scope, rules and working agreements.

## Folder structure

```
src/
  app/                        Next.js App Router
    (public)/                 Public pages: approved content only
      _landing/               Landing page, disabled and out of scope for now
      toy/[code]/             Toy page that the QR code opens
        log/                  Enter the Toy ID to log the toy (the first log starts the journey)
        message/              Leave a message
        journey/              Timeline of owners and messages
        pass-on/              Hand the toy to the next family
    (staff)/                  Staff pages: authenticated, role-checked
      staff/login/
      staff/moderation/       Message approval queue
  components/
    ui/                       Headless primitives styled with brand tokens
    shell/                    Site chrome: passport banner, header, logo, footer
    passport/                 Shared passport components (timeline, message card, ...)
  lib/                        Server-side code (`import 'server-only'`)
    data/                     Data access layer: one module per domain, returns DTOs
    auth/                     Staff session and role checks
    validation/               Input schemas (Toy ID, messages, forms)
    security/                 Rate limiting and sanitising
  styles/                     Global CSS and brand tokens
public/images/                Static images
db/migrations/                Versioned, reversible migrations
scripts/qr/                   QR code and unit ID generation
tests/e2e/                    End-to-end flow tests (unit tests sit next to the code)
docs/decisions/               Decision records
```

Route components, Server Actions and tests live with their route. Code shared between routes goes in `components/` or `lib/`.

## Commands

Next.js 16.5 (App Router, Cache Components on), TypeScript strict, Tailwind v4 restricted to brand tokens. Node 20.9 or later.

Create `.env.local` with the Supabase project URL and publishable key (Supabase dashboard → Connect):

```sh
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

```sh
npm install        # install dependencies
npm run dev        # dev server (Turbopack) at http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # generate route types, then tsc --noEmit
npm run build      # production build
npm start          # serve the production build
```
Not set up yet: tests and db migrate (no test runner or database chosen).
