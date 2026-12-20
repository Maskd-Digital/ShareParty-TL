# Upgrading to Next.js 16

Use this when a project is on 14 or 15, or when code you are about to write must match 16's APIs. Always prefer the version-matched guide in `node_modules/next/dist/docs/` (app/guides/upgrading/version-16) and run the official tooling first:

```bash
npx @next/codemod@canary upgrade latest
# or manually
npm install next@latest react@latest react-dom@latest
```
On 16.4 there is also `npx next@canary upgrade --agent=latest`, which feeds a coding agent version-matched migration guides, codemods and verification steps.

## Requirements
- Node.js 20.9+ (Node 18 dropped), TypeScript 5.1+.
- Browsers: Chrome 111+, Edge 111+, Firefox 111+, Safari 16.4+.

## Breaking changes to fix in code
| Before | Now |
|---|---|
| Synchronous `params`, `searchParams` | `await params`, `await searchParams` |
| Synchronous `cookies()`, `headers()`, `draftMode()` | `await cookies()`, `await headers()`, `await draftMode()` |
| `middleware.ts` / `export function middleware` | `proxy.ts` / `export function proxy` (Node runtime). `middleware.ts` survives only for Edge use and is deprecated |
| `revalidateTag(tag)` | `revalidateTag(tag, 'max')` for SWR, or `updateTag(tag)` in Server Actions for read-your-writes |
| `experimental.ppr`, `experimental_ppr`, `experimental.dynamicIO` | `cacheComponents: true` |
| `next lint`, linting in `next build` | Run ESLint or Biome directly. Codemod: `npx @next/codemod@canary next-lint-to-eslint-cli .` |
| `serverRuntimeConfig`, `publicRuntimeConfig` | Environment variables |
| `experimental.turbopack` | Top-level `turbopack` option |
| AMP APIs | Removed |
| Parallel route slots without `default.js` | Build fails: add `default.js` returning `null` or calling `notFound()` |
| `next/image` local `src` with a query string | Requires `images.localPatterns` |
| `images.domains` | `images.remotePatterns` (deprecated, not yet removed) |
| `next/legacy/image` | `next/image` (deprecated) |

## Behaviour changes to be aware of
- Turbopack is the default bundler for dev and build; webpack via `--webpack`. Custom webpack config needs a decision.
- Image defaults: `minimumCacheTTL` 4 hours (was 60s), `qualities` `[75]`, `imageSizes` no longer includes 16, `maximumRedirects` 3, local IP optimisation blocked unless `dangerouslyAllowLocalIP`.
- The prefetch cache is rewritten (layout deduplication, incremental prefetching): more small requests, much less transfer.
- `scroll-behavior: smooth` is no longer applied automatically; add `data-scroll-behavior="smooth"` to the html element to opt in.
- `next dev` and `next build` use separate output directories and a lockfile prevents two running on the same project.
- ESLint plugin defaults to flat config.

## New in 16 worth adopting
- Cache Components with `"use cache"`, `cacheLife`, `cacheTag`, and `updateTag`, `refresh` (see `caching-and-rendering.md`).
- React Compiler support (stable, opt-in): `reactCompiler: true` and `npm i -D babel-plugin-react-compiler`.
- React 19.2 features: View Transitions, `useEffectEvent`, `<Activity>`.
- Turbopack file-system caching for dev (`experimental.turbopackFileSystemCacheForDev`), build adapters API (alpha), Next.js DevTools MCP.

## Migration order that keeps the app working
1. Upgrade dependencies and run the codemod; fix type errors from async request APIs.
2. Rename `middleware.ts` to `proxy.ts`; confirm matchers and that no route relies on it alone for auth.
3. Replace removed config and `next lint`; get `next build` green with Turbopack.
4. Decide on Cache Components. Enabling it changes defaults from implicit caching to explicit; do it as its own change and check every data function for a `cacheLife` and tag.
5. Re-run security and cross-user cache checks (`security.md` section 10).
