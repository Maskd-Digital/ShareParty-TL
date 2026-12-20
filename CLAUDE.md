# CLAUDE.md: ShareParty Toy Passport

## Project
A standalone "toy passport" site for ShareParty, a toy company with about 500 toy types whose toys are passed between families. Each toy carries a lid sticker with a QR code and a printed Toy ID. The site shows the toy's journey and the owners' messages. It is built by Mask'd Studio.

- **Scope:** the passport site only. The Shopify store is separate and there is no Shopify integration or development.
- **Landing page (`/`):** out of scope for now. The built page is parked in `src/app/(public)/_landing/` and not routed; families enter through the QR link `/toy/[code]`.
- **Plan:** 224 h = 2 developers x 14 working days x 8 h.
- **Workstreams:** discovery and data model, backend/DB/API, QR and unit-ID pipeline, passport page and timeline, pass-on flow, moderation dashboard, hosting, QA/security/privacy, launch and training.

## User flow (do not change without asking)
1. Scan the QR code. It opens the public toy page.
2. Enter the Toy ID printed on the sticker to log the toy. The first log starts its journey.
3. Leave a message (text, plus recorded audio if the design guide specifies it).
4. The journey page shows the timeline of owners and their messages.
5. Pass it on to the next family.
6. Staff approve every message before it is public (moderation queue).

## Stack and skills
- Next.js (App Router), TypeScript strict, Node 20.9+. Follow the `nextjs-engineering` skill.
- UI work: follow the `design-guide-sp` skill (Forest #18423B, Mustard #E1AD53, Paper #F5F5ED, Yeseva One headings, Lato body). No generic UI-kit look: use headless primitives with brand tokens.
- Before using a Next.js API you are unsure about, read `node_modules/next/dist/docs/`.
- Database and auth: Supabase (Postgres, Supabase Auth for staff). Clients are in `src/lib/supabase/` (`server.ts` for server code, `client.ts` for Client Components); `src/proxy.ts` refreshes sessions on `/staff` routes only. Protect every table with Row Level Security: the publishable key is public.
- Hosting: not confirmed. Ask before choosing.

## Domain rules
- Toy ID is the key for logging a toy. Validate its format and existence on the server, rate-limit attempts, and never reveal whether other IDs exist.
- Messages are untrusted user content: sanitise, length-limit, and keep them hidden until approved.
- Journey data is personal. Show first names or initials only, never addresses or contact details. Collect the minimum, and check Sri Lanka PDPA and any other market's rules before launch.
- Public pages show approved content only. Staff pages require authentication and role checks on every action.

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
```
Not set up yet: tests and db migrate (no test runner or database chosen).

## Open items
Confirm with the client: moderation SLA, audio recording yes or no, Toy ID format and the number of units, languages (English, Sinhala, Tamil), data retention, and the domain and hosting.
