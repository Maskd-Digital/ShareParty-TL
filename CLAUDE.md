# CLAUDE.md: ShareParty Toy Passport

## Project
A standalone "toy passport" site for ShareParty, a toy company with about 500 toy types whose toys are passed between families. Each toy carries a lid sticker with a QR code and a printed Toy ID. The site shows the toy's journey and the owners' messages. It is built by Mask'd Studio.

- **Scope:** the passport site only. The Shopify store is separate and there is no Shopify integration or development.
- **Entry points:** the QR link `/toy/[code]`, and the landing page `/` for people who type the web address (Toy ID box that opens the log step).
- **Plan:** 224 h = 2 developers x 14 working days x 8 h.
- **Workstreams:** discovery and data model, backend/DB/API, QR and unit-ID pipeline, passport page and timeline, pass-on flow, moderation dashboard, hosting, QA/security/privacy, launch and training.

## User flow (do not change without asking)
1. Scan the QR code. It opens the public toy page.
2. Enter the Toy ID printed on the sticker to log the toy. The first log starts its journey.
3. Leave a message: a voice note (up to 60 seconds) or written words.
4. The journey page shows the timeline of owners and their messages.
5. Pass it on to the next family.
6. Staff approve every message before it is public (moderation queue).

## Stack and skills
- Next.js (App Router), TypeScript strict, Node 20.9+. Follow the `nextjs-engineering` skill.
- UI work: follow the `design-guide-sp` skill (Forest #18423B, Mustard #E1AD53, Paper #F5F5ED, Yeseva One headings, Lato body). No generic UI-kit look: use headless primitives with brand tokens.
- Before using a Next.js API you are unsure about, read `node_modules/next/dist/docs/`.
- Database and auth: Supabase (Postgres, Supabase Auth for staff). Clients are in `src/lib/supabase/` (`server.ts` for server code, `client.ts` for Client Components); `src/proxy.ts` refreshes sessions on `/staff` routes only. Protect every table with Row Level Security: the publishable key is public. Family-facing data (toys, logs) is read and written only by the server through `src/lib/supabase/admin.ts` (secret key, `SUPABASE_SECRET_KEY`); those tables have RLS on and no public policies. Migrations live in `supabase/migrations/`, each with a rollback in `supabase/rollbacks/`.
- Hosting: not confirmed. Ask before choosing.
- Motion: GSAP (`gsap`, `@gsap/react`). Import from `src/lib/motion/gsap.ts` and use its `MOTION` tokens; reusable pieces live in `src/components/motion/`. Start states are set in CSS (`data-motion-start` in `globals.css`), so nothing is hidden before hydration. The family pages have a doodle background (`DoodleBackground` in the public layout): line doodles of the brand mark's motifs that draw themselves once, then drift slowly, never linked to scroll. Keep to the design guide: eased, no bounce or confetti, and nothing moves under reduced motion.

## Domain rules
- The Toy ID is the unit's six-character unique ID (e.g. K7M4XP; no 0, 1, I, L or O), never the SKU, which all units of a product share. Real Toy IDs stay out of git (`scripts/toys/build-import.mjs` turns the unit list into import SQL).
- Toy ID is the key for logging a toy. Validate its format and existence on the server, rate-limit attempts, and never reveal whether other IDs exist.
- Messages are untrusted user content: sanitise, length-limit, and keep them hidden until approved.
- Posting a message needs proof of the toy: either the one-time message pass a successful log issues (httpOnly cookie scoped to the toy, hash stored on the log for 24 hours, spent on use; `src/lib/security/message-pass.ts`) or the Toy ID again. One message per family: voice or written.
- Voice notes sit in the private `voice-notes` bucket and play only through routes that check approval (public) or staff rights (`/staff/voice`). Never put a storage link in a page or a cached DTO. A voice note needs a staff-typed transcript before it can be approved. See `docs/decisions/0001-voice-notes.md`.
- Family names from logs are also held for review: public pages show approved logs only.
- Journey data is personal. Show first names or initials only, never addresses or contact details. Collect the minimum, and check Sri Lanka PDPA and any other market's rules before launch.
- Public pages show approved content only. Staff pages require authentication and role checks on every action: staff data functions start with `requireStaff()` (`src/lib/auth/staff.ts`), and staff are rows in `staff_members`.

## Working agreements
- Read the code before changing it. Make the smallest change that solves the task and match existing patterns.
- Ask when requirements are ambiguous or a change affects the flow, data model or scope. Otherwise decide, and state the assumption.
- Do not add dependencies, services or features that were not asked for.
- One logical change per commit, with a message that says why. Never commit secrets or `.env*`.

## Engineering practices
- **Types and validation:** strict TypeScript, no `any`. Validate all external input at the boundary with a schema.
- **Security:** authorise on the server at every entry point (actions, route handlers, pages). Secrets stay server-side. Return minimal DTOs.
- **Errors:** handle expected failures as values, show friendly messages, and never leak internals. Log with context, but never log personal data.
- **Structure:** small, single-purpose functions and components. Name things for what they mean. Comment the why, not the what. Delete dead code.
- **Data:** migrations are versioned and reversible. Add indexes for the lookups you actually do. Never edit production data by hand.
- **Performance:** fetch in parallel, stream slow parts, keep client JS small, and optimise images. Measure before optimising.
- **Accessibility:** semantic HTML, keyboard operable, visible focus, contrast of at least 4.5:1 (white on Mustard fails), alt text, and captions or transcripts for audio. Support mobile first, since scans happen on phones.
- **Testing:** test business rules (ID logging, moderation, pass-on) and permissions. Cover wrong-user and unapproved-message cases. Run lint, typecheck, tests and `next build` before calling work done.
- **Docs:** keep this file and the README current. Record decisions that took discussion.

## Commands
```sh
npm install        # install dependencies
npm run dev        # dev server (Turbopack) at http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # generate route types, then tsc --noEmit
npm run build      # production build
npm start          # serve the production build
npm test           # unit tests (Vitest)
npm run test:db    # database tests, against the local Supabase only (supabase start)
supabase db push   # apply supabase/migrations to the linked project
```

## Open items
Confirm with the client: moderation SLA, consent wording for children's voices, ages and names of the 48, 100 and cube toys, languages (English, Sinhala, Tamil), data retention (recordings included), and the domain and hosting.
