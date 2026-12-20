# Caching and rendering (Cache Components)

Applies to Next.js 16. Cache Components replace the implicit caching of older App Router versions. Unlike that model, caching is entirely opt-in: all dynamic code in a page, layout or route handler runs at request time by default, and you mark what may be cached.

## Contents
1. Enabling it
2. Mental model: shell, cached content, dynamic holes
3. `use cache` rules
4. Cache lifetimes and tags
5. Invalidation after mutations
6. Runtime data and personalised content
7. Next.js 16.4 additions
8. Common mistakes

## 1. Enabling it
```ts
// next.config.ts
const nextConfig = { cacheComponents: true };
export default nextConfig;
```
New projects from `create-next-app` on 16.4 start with `cacheComponents: true` and `partialPrefetching: true`; existing apps set them manually. The old `experimental.ppr`, `experimental_ppr` and `experimental.dynamicIO` flags are gone. Cache Components are the recommended default for every app and become the framework default in Next.js 17.

## 2. Mental model
- A route is prerendered into a **static shell**: everything that doesn't depend on a request, plus cached results, is included.
- Content that needs request data (cookies, headers, search params) or uncached async work becomes a **dynamic hole**. It must sit inside `<Suspense>` with a fallback, and streams in at request time.
- So the design question for each piece of UI is: static, cached with a lifetime, or dynamic behind Suspense.

## 3. `use cache` rules
- Add `"use cache"` at the top of a file (caches its exports), a component or page body, or an async function body. The compiler generates the cache key from the function and its serializable arguments and captured values.
- **Cached scopes cannot read `cookies()`, `headers()` or `searchParams`**, and the restriction follows the call stack, so a helper called from a cached function can't either. Read them outside, validate, and pass values in as arguments. This is the preferred pattern.
- Arguments and return values must be serializable.
- Outputs are stored by a cache handler (in memory by default) and last until they revalidate. On multi-instance or self-hosted deployments, plan for a shared handler and, for Server Actions, a stable `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` across instances.

```tsx
// lib/orders.ts
import { cacheLife, cacheTag } from 'next/cache'

export async function getOrderSummary(accountId: string) {
  'use cache'
  cacheLife('hours')
  cacheTag(`orders-${accountId}`)
  return db.orders.summary(accountId)
}
```

## 4. Lifetimes and tags
- `cacheLife(profile)` sets the lifetime; use a built-in profile (`'max'`, `'days'`, `'hours'`, and so on), an inline object, or a reusable profile defined in `next.config`. **Always pair a cache directive with `cacheLife`**; without one the implicit `default` profile applies.
- `cacheTag(name)` labels an entry for on-demand invalidation. Derive tags from stable identifiers (`orders-${accountId}`).

## 5. Invalidation after mutations
| API | Use when |
|---|---|
| `updateTag(tag)` | In a Server Action, the user must see their own write immediately (profile edit, form submit). Expires the entry and reads fresh data in the same request. |
| `revalidateTag(tag, 'max')` | Content tolerates eventual consistency. Serves stale data instantly and refreshes in the background. The one-argument form is deprecated. |
| `refresh()` | In a Server Action, refresh only *uncached* data elsewhere on the page (notification counts, live status). Doesn't touch the cache. |

`revalidatePath` and `revalidateTag` are mutation capabilities: authorize whoever can trigger them.

## 6. Runtime data and personalised content
- Preferred: read the cookie or header in the dynamic part of the tree, pass the verified value to a cached function.
- `'use cache: private'` allows runtime APIs inside the cached scope, keyed by the request's cookies and headers, and the output is delivered to the browser. Use it only when moving runtime access out is impractical, and set a finite lifetime when personalised output should revalidate. It doesn't make over-broad data safe.
- `'use cache: remote'` is for entries that should survive across requests and instances when a dynamic context would otherwise re-run an expensive upstream call on every request (CMS, database, external API). It cannot read runtime values directly either.
- Cache keys should include verified dimensions (user, tenant, permission version, locale), not raw cookies or tokens.

## 7. Next.js 16.4 additions
- `ensureStatic` (exported from a route or layout) fails the build if dynamic content reaches the shell, prefetch or full navigation. Use it on pages that must stay instant, such as a public landing page.
- `navigation()` and `prefetch()` from `next/cache` keep cached content out of prefetches and defer it to a real navigation, useful for heavy pages like inboxes.
- Navigation and layout deduplication: a shared layout is downloaded once for many `<Link>`s, and prefetching is incremental.
- Next.js DevTools (including its MCP server) can show blocking navigations and dynamic holes; use it when a page feels slow.

## 8. Common mistakes
- Putting `cookies()` or `headers()` inside a `"use cache"` function (fails or, worse, gets worked around by caching shared output for one user).
- A cache directive with no `cacheLife`, so lifetime is whatever `default` is.
- Runtime data read at the top of a page with no Suspense, which makes the whole route dynamic and removes the static shell.
- Using `revalidateTag(tag)` with one argument, or `updateTag` outside a Server Action.
- Assuming dev mode behaves like production: always check with `next build && next start`.
