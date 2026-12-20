# Performance rules (Vercel React best practices)

Condensed from Vercel's `react-best-practices` agent skill (vercel-labs/agent-skills), which holds about 70 rules in 8 categories ranked by impact. Fix higher categories first: a waterfall costs far more than any re-render. To get the full set with incorrect and correct code examples per rule, install it alongside this skill: `npx skills add vercel-labs/agent-skills`.

## Contents
1. Eliminating waterfalls (critical)
2. Bundle size (critical)
3. Server-side performance (high)
4. Client-side data fetching (medium-high)
5. Re-render optimisation (medium)
6. Rendering performance (medium)
7. JavaScript performance (low-medium)
8. Advanced patterns (low)

## 1. Eliminating waterfalls (critical) `async-`
- `async-cheap-condition-before-await`: test cheap synchronous conditions before awaiting flags or remote values.
- `async-defer-await`: await only in the branch that needs the result.
- `async-parallel`: run independent operations together with `Promise.all()`.
- `async-dependencies`: for partially dependent operations, start each as soon as its inputs are ready (the `better-all` pattern).
- `async-api-routes`: in route handlers start promises early and await late.
- `async-suspense-boundaries`: use Suspense to stream content instead of blocking the page.

## 2. Bundle size (critical) `bundle-`
- `bundle-barrel-imports`: import from the specific module, not a barrel file.
- `bundle-analyzable-paths`: use static, analyzable import paths so bundles and traces stay narrow.
- `bundle-dynamic-imports`: load heavy components with `next/dynamic`.
- `bundle-defer-third-party`: load analytics and logging after hydration.
- `bundle-conditional`: load modules only when their feature is enabled.
- `bundle-preload`: preload on hover or focus for perceived speed.

## 3. Server-side performance (high) `server-`
- `server-auth-actions`: authenticate Server Actions the same way as API routes.
- `server-cache-react`: `React.cache()` to deduplicate work within a request.
- `server-cache-lru`: an LRU cache to share results across requests.
- `server-dedup-props`: don't serialize the same data twice in RSC props.
- `server-hoist-static-io`: move static I/O (fonts, logos) to module scope.
- `server-no-shared-module-state`: no mutable per-request state at module level in RSC/SSR; it leaks between requests.
- `server-serialization`: pass only the data Client Components need.
- `server-parallel-fetching`: restructure components so their fetches run in parallel.
- `server-parallel-nested-fetching`: run per-item nested fetches inside `Promise.all`.
- `server-after-nonblocking`: use `after()` for work that shouldn't block the response.

## 4. Client-side data fetching (medium-high) `client-`
- `client-swr-dedup`: SWR (or equivalent) for automatic request deduplication.
- `client-event-listeners`: avoid registering duplicate global listeners.
- `client-passive-event-listeners`: passive listeners for scroll handling.
- `client-localstorage-schema`: version localStorage data and keep it small.

## 5. Re-render optimisation (medium) `rerender-`
- `rerender-defer-reads`: don't subscribe to state that is only read inside callbacks.
- `rerender-memo`: move expensive work into memoized components.
- `rerender-memo-with-default-value`: hoist non-primitive default props out of render.
- `rerender-dependencies`: primitive values in effect dependencies.
- `rerender-derived-state`: subscribe to derived booleans, not raw values.
- `rerender-derived-state-no-effect`: compute derived state during render, not in effects.
- `rerender-functional-setstate`: functional `setState` keeps callbacks stable.
- `rerender-lazy-state-init`: pass a function to `useState` when the initial value is expensive.
- `rerender-simple-expression-in-memo`: skip memo for simple primitive expressions.
- `rerender-split-combined-hooks`: split hooks whose dependencies are independent.
- `rerender-move-effect-to-event`: interaction logic belongs in event handlers, not effects.
- `rerender-transitions`: wrap non-urgent updates in `startTransition`.
- `rerender-use-deferred-value`: defer expensive renders so input stays responsive.
- `rerender-use-ref-transient-values`: frequently changing transient values go in refs.
- `rerender-no-inline-components`: never define components inside components.

## 6. Rendering performance (medium) `rendering-`
- `rendering-animate-svg-wrapper`: animate a wrapping div, not the SVG element.
- `rendering-content-visibility`: `content-visibility` on long lists.
- `rendering-hoist-jsx`: move static JSX outside components.
- `rendering-svg-precision`: reduce SVG coordinate precision.
- `rendering-hydration-no-flicker`: inline script to supply client-only data without flicker.
- `rendering-hydration-suppress-warning`: suppress hydration warnings only for expected mismatches.
- `rendering-activity`: use `<Activity>` to show and hide content while keeping state.
- `rendering-conditional-render`: ternaries rather than `&&` (avoids rendering `0`).
- `rendering-usetransition-loading`: prefer `useTransition` for loading state.
- `rendering-resource-hints`: React DOM resource hints to preload resources.
- `rendering-script-defer-async`: `defer` or `async` on script tags.

## 7. JavaScript performance (low-medium) `js-`
- `js-batch-dom-css`: apply CSS changes together via classes or `cssText`.
- `js-index-maps`: build a `Map` for repeated lookups.
- `js-cache-property-access`: cache object properties read inside loops.
- `js-cache-function-results`: cache function results in a module-level `Map`.
- `js-cache-storage`: cache localStorage and sessionStorage reads.
- `js-combine-iterations`: merge several filter/map passes into one loop.
- `js-length-check-first`: compare array lengths before expensive comparisons.
- `js-early-exit`: return early.
- `js-hoist-regexp`: create RegExps outside loops.
- `js-min-max-loop`: find min or max with a loop instead of sorting.
- `js-set-map-lookups`: `Set`/`Map` for constant-time lookups.
- `js-tosorted-immutable`: `toSorted()` to avoid mutating arrays.
- `js-flatmap-filter`: `flatMap` to map and filter in one pass.
- `js-request-idle-callback`: defer non-critical work to idle time.

## 8. Advanced patterns (low) `advanced-`
- `advanced-effect-event-deps`: don't include `useEffectEvent` results in effect dependencies.
- `advanced-event-handler-refs`: store event handlers in refs.
- `advanced-init-once`: initialise the app once per page load.
- `advanced-use-latest`: a `useLatest` hook for stable callback refs.

## Measuring
Optimise from measurements: run Lighthouse against a production build (`next build && next start`) in a clean browser profile, check field data and Core Web Vitals (`useReportWebVitals`), and inspect bundle size with the bundle analyzer. Lab scores are simulated and don't replace field data.
