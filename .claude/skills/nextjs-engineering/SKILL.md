---
name: nextjs-engineering
description: Engineering standards for building, reviewing, debugging and upgrading Next.js (App Router) apps the way Vercel and the Next.js team recommend. Covers Server vs Client Components, Cache Components and "use cache", data fetching, Server Actions, auth and data security, proxy.ts, Turbopack, performance (Vercel's React best practices), and the production checklist. Use for any task in a Next.js repo or that mentions Next.js, React Server Components, the app/ directory, next.config, route handlers, server actions, caching or revalidation, or deploying to Vercel, even when the user just says "build this page" or "why is this slow" and never names Next.js.
---

# Next.js engineering standards (Vercel)

This skill encodes what Vercel and the Next.js team publish as good practice, condensed into rules you can apply while coding. It was researched in December 2026 against Next.js 16.4. Where a rule comes from a specific source it is listed under "Sources" at the end; rules marked *(team convention)* are sensible defaults, not Vercel requirements.

## Baseline

| Item | Value |
|---|---|
| Latest stable | Next.js 16.4 (released 6 Oct 2026), React 19.x |
| Minimum runtime | Node.js 20.9, TypeScript 5.1 |
| Router | App Router for all new work; Pages Router only when maintaining old code |
| Bundler | Turbopack is the default (`--webpack` to opt out) |
| Caching model | Cache Components (`cacheComponents: true`, `"use cache"`) is the recommended default and becomes the framework default in Next.js 17 |

Check `package.json` first. Everything below assumes 16.x; if the project is older, say so and read `references/upgrading-to-16.md` before writing code that touches request APIs, caching or middleware.

## Step 0: read the docs that ship with the installed version

Your training data predates the installed Next.js. From 16.2 the full docs are bundled at `node_modules/next/dist/docs/` (same structure as nextjs.org/docs, with an `llms.txt` index), and `create-next-app` writes an `AGENTS.md` telling agents to read them. Before writing code for an API you are not certain about, grep that folder (for example `grep -ri "use cache" node_modules/next/dist/docs/llms.txt`) and follow it over this skill, and heed any deprecation notes. On older versions fetch the `.md` version of the page from nextjs.org/docs. In a monorepo `next` may not resolve from the repo root; look in the app's own `node_modules`.

If the project has no `AGENTS.md`, suggest adding one: Vercel's evals found a persistent `AGENTS.md` docs pointer beat on-demand skills for Next.js docs, because the agent doesn't have to decide to look.

## Work in this order

Vercel's React best-practices rank fixes by impact, and most performance work fails because it starts too low in the stack. Fix in this order and stop when the problem is solved:

1. Waterfalls: sequential awaits that could run in parallel, fetches nested inside children.
2. Bundle size: client code that could stay on the server, barrel imports, heavy libraries loaded eagerly.
3. Server-side performance: per-request dedup, serialization size, blocking work.
4. Client data fetching, then re-renders, then rendering, then micro-optimisations.

The full rule list is in `references/performance-rules.md`. Read it when reviewing or optimising.

## Core rules

### Components and the server/client boundary
- Components are Server Components by default. Add `'use client'` only for state, effects, event handlers or browser APIs. The directive marks an entry point into client code, so everything it imports joins the client bundle.
- Keep client boundaries at the leaves: extract the interactive part (a button, a recorder, a form field) into a small Client Component and pass server-rendered content in through `children` or props.
- Props crossing the boundary must be serializable (event handlers can't cross; Server Actions can) and everything you pass is visible in the browser. Pass only the fields the client needs, never whole ORM records or session objects.
- Context providers are Client Components. Wrap `{children}` in a thin provider file placed as deep in the tree as possible.
- Put `import 'server-only'` at the top of modules that touch secrets or the database, so an accidental client import fails the build.
- In 16, request data is async: `await params`, `await searchParams`, `await cookies()`, `await headers()`, `await draftMode()`. Synchronous access is removed.
- Use `<Link>` for internal navigation (client transitions and prefetching), and the framework's image, font and metadata features instead of hand-rolled equivalents.
- Define `error.tsx`, `not-found.tsx` and `loading.tsx` (or Suspense) at sensible segments so failures and slow parts degrade gracefully.

### Data fetching
- Fetch on the server, in the component that needs the data. Don't call your own Route Handler from a Server Component: call the data layer function directly.
- Start independent requests together (`Promise.all`, or start early and await late) and wrap slow sections in `<Suspense>` so the shell streams first.
- Deduplicate non-`fetch` work within a request with `React.cache()`. Move work that doesn't affect the response (logging, analytics, emails) into `after()`.
- Don't use Server Actions to read data. Next.js dispatches actions one at a time per client, so they serialize.
- Client-side fetching is for user-driven or live data; use SWR or TanStack Query for deduplication rather than raw `useEffect` fetches.

### Caching (Cache Components)
- Dynamic is the default; caching is opt-in with `"use cache"` on a file, component or function. Pair every directive with `cacheLife(...)`, otherwise the implicit `default` profile applies.
- Cached scopes cannot read `cookies()`, `headers()` or `searchParams`. Read them outside the scope, validate them, and pass the value as an argument. Components that read request data belong inside `<Suspense>`.
- Tag entries with `cacheTag(...)`. After a mutation: `updateTag(tag)` in a Server Action for read-your-writes, `revalidateTag(tag, 'max')` for stale-while-revalidate (the one-argument form is deprecated), `refresh()` for uncached data shown elsewhere.
- Never cache per-user data in a shared scope. See `references/caching-and-rendering.md` for `use cache: private` and `use cache: remote`, and for the 16.4 `ensureStatic` check.

### Mutations
- Use Server Actions (or Route Handlers for webhooks and third-party callers) for writes, with `<form action>` and `useActionState`. Return expected errors (validation, not found) as values and reserve exceptions for unexpected failures.
- Every exported Server Action is a public POST endpoint. Authenticate, authorize and validate inside each one. See Security.

### Security (non-negotiable)
- Put authorization in a server-only data access layer that every protected path goes through, and return minimal DTOs. Page-level checks don't protect actions, route handlers or other entry points.
- Treat Server Action arguments as untrusted input: validate with a schema, derive identity on the server, and check permission on the exact object (client-supplied IDs are selectors, not proof).
- `proxy.ts` is for optimistic redirects, headers and request filtering, never the only authorization layer. Matchers can miss routes, and middleware-only auth was bypassable in CVE-2025-29927.
- Only values meant to be public get the `NEXT_PUBLIC_` prefix; validate required env at startup and fail closed.
- Details and the testing checklist are in `references/security.md`.

### Routing, config and tooling
- In 16, `proxy.ts` (Node runtime, exported `proxy`) replaces `middleware.ts`; keep `middleware.ts` only for Edge-runtime needs.
- `next lint` is removed: run ESLint (flat config) or Biome directly, plus `tsc --noEmit`, in CI. `next build` no longer lints.
- `images.domains` is deprecated: use `images.remotePatterns` with every field set (omitted fields act as wildcards). Keep `dangerouslyAllowLocalIP` and `productionBrowserSourceMaps` off unless reviewed.
- The React Compiler is stable but opt-in (`reactCompiler: true` plus `babel-plugin-react-compiler`); expect slower builds. With it on, don't hand-write `useMemo`/`useCallback` unless profiling shows a need *(team convention)*.
- Parallel route slots each need a `default.js`, or the build fails.

### Project conventions *(team convention)*
- TypeScript strict mode. Colocate a route's components, actions and tests with the route; share through a small `lib/` or `components/` layer.
- One data-access module per domain (`lib/data/orders.ts`) with `server-only`, schema-validated inputs and DTO outputs.
- Test auth and data paths by calling Server Actions and handlers directly, not by clicking through the UI.

## Before you call it done

Run `next build` and `next start` locally, since dev mode hides caching and static/dynamic behaviour, then check:
- [ ] No sensitive field in any prop passed to a Client Component or returned from an action.
- [ ] Every Server Action and Route Handler authenticates and authorizes on its own.
- [ ] No `cookies()`, `headers()` or `searchParams` inside a `"use cache"` scope; every cache has a `cacheLife` and, if mutated, a tag.
- [ ] No sequential awaits that could run in parallel; slow sections sit behind Suspense.
- [ ] `'use client'` appears only on leaf components; no barrel imports pulling large libraries into client bundles.
- [ ] Database and server functions are deployed in the same region.
- [ ] Core Web Vitals measured (Lighthouse on a production build, plus field data); bundle size checked with the bundle analyzer.
- [ ] Lint, typecheck and build pass; `.env*` is git-ignored.

## References

| Read when | File |
|---|---|
| Reviewing or optimising performance | `references/performance-rules.md` |
| Touching caching, revalidation, Suspense or static/dynamic behaviour | `references/caching-and-rendering.md` |
| Auth, Server Actions, route handlers, env vars, CSP, caching user data | `references/security.md` |
| Project is on 14 or 15, or migrating to 16 | `references/upgrading-to-16.md` |

## Sources

- Vercel, react-best-practices agent skill (vercel-labs/agent-skills) and "Introducing: React Best Practices" (vercel.com/blog)
- Next.js 16 release post (nextjs.org/blog/next-16); Next.js 16.4 coverage (InfoQ, Nov 2026)
- Next.js docs: production checklist, data security guide, server actions guide, `use cache`, `use cache: private`, `use cache: remote`, server and client boundary, AI coding agents guide
- OWASP Next.js Security Cheat Sheet
- Vercel, "AGENTS.md outperforms skills in our agent evals"

Rules can change between releases. When a rule here conflicts with the bundled docs for the installed version, the bundled docs win.
