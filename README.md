# ShareParty Toy Passport

A standalone site that shows a toy's journey between families. Scan the lid QR code, log the toy with its Toy ID, leave a message, and pass it on. Staff approve every message before it is public. Built by Mask'd Studio. See `CLAUDE.md` for scope, rules and working agreements.

## Folder structure

```
src/
  app/                        Next.js App Router
    (public)/                 Public pages: approved content only
      page.tsx                Landing page: brand line and Toy ID box into the log step
      privacy/                Privacy summary (placeholder until the full policy)
      toy/[code]/             Toy page that the QR code opens
        log/                  Enter the Toy ID to log the toy (the first log starts the journey)
        message/              Leave a voice or written message
        voice/[messageId]/    Plays an approved voice note
        journey/              Timeline of owners and messages
        pass-on/              Hand the toy to the next family
    (staff)/                  Staff pages: authenticated, role-checked
      staff/login/
      staff/moderation/       Approval queue: names, written messages, voice notes
      staff/voice/            Plays any voice note, for staff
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
public/brand/                 Logo and favicon marks
public/images/                Static images
supabase/migrations/          Versioned migrations (Supabase CLI)
supabase/rollbacks/           One rollback script per migration
supabase/seed.sql             Sample toys for local development only
scripts/toys/                 Turns the client's unit list into the import SQL
scripts/qr/                   QR code and unit ID generation
tests/db/                     Database tests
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
SUPABASE_SECRET_KEY=...   # server only: the data layer reads and writes the toy tables with it
```

### Staff

Staff sign in at `/staff/login`. In the Supabase dashboard, turn off "Allow new users to sign up" (Authentication settings), create each person's account under Authentication → Users, then make it staff in the SQL editor:

```sql
insert into public.staff_members (user_id) select id from auth.users where email = '...';
```

Delete that row to remove their access at once.

### Database

The toy tables (`toy_types`, `toys`, `toy_logs`, `messages`) and `staff_members` have Row Level Security on and no public policies: only this server, using the secret key, can read or write them. To apply the migrations to the linked project:

```sh
supabase link --project-ref <ref>
supabase db push                 # applies supabase/migrations
```

Then load the units. Each has a six-character unique ID, the Toy ID families type; the SKU only names the product. The unit list and the generated SQL hold real Toy IDs, so both are git-ignored:

```sh
mkdir -p supabase/imports
node scripts/toys/build-import.mjs SKU_ITEMLIST.csv > supabase/imports/toys.sql
```

Run the generated file once in the Supabase SQL editor or with `psql`. It is one transaction, gives every unit a random QR code, and skips units that already exist.

To undo a migration, run its script in `supabase/rollbacks/`. `supabase/seed.sql` holds the two sample toys (`/toy/k7m2xq` with Toy ID TESTA2, `/toy/p4d9wn` with TESTB2); run it on development databases only.

```sh
npm install        # install dependencies
npm run dev        # dev server (Turbopack) at http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # generate route types, then tsc --noEmit
npm run build      # production build
npm start          # serve the production build
npm test           # unit tests
npm run test:db    # database tests, against the local Supabase only
```

The database tests need Docker and `supabase start`. Phones only allow the microphone over HTTPS, so to try recording on one, run `npx next dev --experimental-https` and open the computer's network address.
