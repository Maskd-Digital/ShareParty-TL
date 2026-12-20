# Security for Next.js apps

Based on the Next.js data security guide, the Server Actions guide and the OWASP Next.js Security Cheat Sheet. The common thread: a Next.js app has many server entry points (pages, Server Components, Server Actions, Route Handlers, proxy), and anything returned from server code can reach the browser. Put checks where the data is, not only where the route is.

## Contents
1. Data access layer and DTOs
2. Server Actions
3. Proxy (formerly middleware)
4. Route Handlers
5. What reaches the browser; env vars
6. CSP and headers
7. CSRF and origin
8. Caching user data
9. Images, rewrites and config
10. Testing

## 1. Data access layer (DAL) and DTOs
- One server-only module (`import 'server-only'`) performs authorization and every protected read or write goes through it.
- Return explicit DTOs containing only the fields this caller may see. Never return ORM records, session objects or raw rows.
- Select only the columns you need at the data source.
- Keep the actions and components thin: they validate input, call the DAL, then handle Next.js concerns such as revalidation and redirects.

## 2. Server Actions
- A Server Action that is exported creates a **public HTTP endpoint**. Next.js gives actions encrypted, non-deterministic IDs (recalculated between builds) and encrypts closure variables, but you must still treat them as public. Page-level authentication does not extend to them.
- Classify each action as public or protected and enforce it inside the action.
- Validate every argument as untrusted input, with a schema.
- Derive identity on the server (from the session); never trust a user ID in arguments.
- Check permission on the exact object being read or changed. Client-supplied user or tenant IDs are selectors, not proof.
- Return only authorized fields, since return values are serialized to the client.
- Rate-limit, or re-authenticate, expensive or high-impact actions.
- Expected failures go back as values (`{ error: '...' }`) for `useActionState`; don't leak internals in thrown errors.

## 3. Proxy (formerly middleware)
- Use `proxy.ts` for optimistic redirects, request filtering, headers and CSP nonces.
- It must **never be the only authorization layer**. Matchers can omit routes, and CVE-2025-29927 let affected self-hosted versions bypass middleware-only auth. Re-authorize at the handler or data source.
- Keep Next.js patched; security releases ship frequently.

## 4. Route Handlers
- Each handler is a public HTTP endpoint with an explicit audience: public, authenticated, service, or webhook.
- Protecting a page doesn't protect a related API route.
- Verify webhook signatures; apply object- and tenant-level authorization to protected APIs.
- If only a Server Component needs the data, call the DAL directly and don't create an endpoint.

## 5. What reaches the browser; environment variables
- Assume anything returned from server code, including Server Component payloads and props passed to Client Components, reaches the browser.
- Never pass secrets to Client Components. `server-only` is a build-time guard against importing a module, not a guarantee against an explicit leak of sensitive return values.
- Prefix with `NEXT_PUBLIC_` only values that are intentionally public: they are bundled into client JavaScript.
- Validate security-sensitive config at startup and fail closed when it is missing or invalid.
- `.env*` files stay out of version control. `serverRuntimeConfig` and `publicRuntimeConfig` are removed in 16: use environment variables.
- Draft Mode: protect the handler that enables it (it sets a bypass cookie), and require a high-entropy secret for CMS integrations.

## 6. CSP and headers
- Generate a unique, unpredictable nonce per response in `proxy.ts`; don't cache HTML in a way that reuses it.
- Nonce-based CSP requires dynamic rendering, which disables static optimisation and ISR for those pages; weigh that against your performance goals.
- Never ship development-only directives such as `'unsafe-eval'` in a production policy.

## 7. CSRF and origin
- Server Actions use POST, and Next.js compares the `Origin` header with the host. That does not replace authentication, authorization or CSRF defences.
- Keep `serverActions.allowedOrigins` narrow.
- Self-hosted: make sure only trusted infrastructure can set `Host` or `X-Forwarded-Host`.

## 8. Caching user data
- Classify each cache's audience before caching, and never let a cache serve a broader audience than the data permits.
- Put verified dimensions (user, tenant, permission version, locale) in cache keys, not raw cookies or tokens.
- After permission or tenancy changes, invalidate the affected tags or bump a permission version.
- Authorize callers of `revalidatePath` and `revalidateTag`.
- `'use cache: private'` output is delivered to the browser, so it doesn't make over-broad data safe.

## 9. Images, rewrites and config
- Define every `images.remotePatterns` field (omitted fields behave like wildcards); `images.domains` is deprecated. Local images with query strings need `images.localPatterns`.
- Keep `images.dangerouslyAllowLocalIP` and `productionBrowserSourceMaps` off unless there's a reviewed need.
- Resolve external rewrite hosts from a fixed allowlist. A rewrite masks a destination; it isn't an authorization boundary.
- Never run `next dev` as a production service. Sanitize any HTML from outside sources (DOMPurify; `isomorphic-dompurify` where code runs on both server and client).

## 10. Testing
- Call Server Actions and handlers directly, without loading their page first.
- Test unauthenticated, unauthorized, wrong-owner and wrong-tenant requests against every protected operation.
- Run cross-user cache tests: fill the cache as user A, then request the same route as user B.
- Derive the inventory of entry points from the source tree (all `'use server'` files, `route.ts`, `proxy.ts`) so new ones can't slip past review.
