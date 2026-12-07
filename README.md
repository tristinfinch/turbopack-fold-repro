# Not a Turbopack bug: a truthy string used as a condition

> **Retracted.** This repo was the reproduction for vercel/next.js#102914 (and the
> earlier #102909 / #102911). The Next.js team correctly closed it: **Turbopack
> was right, and the bug was in this code.** The repo is archived and kept only
> so links to it still resolve.

## What actually happened

The original `app/page.tsx` did this:

```tsx
export type Mode = "dock" | "flow";

function resolveMode(...): Mode {
  return isMobile && active && keyboardOpen ? "dock" : "flow";
}

const docked = resolveMode(true, active, true); // always "dock" or "flow"
docked ? "hidden" : active ? "shown" : "dim";   // a non-empty string is always truthy
```

`resolveMode` always returns a non-empty string, so `docked` is always truthy.
The ternary always takes its first branch and the dock always renders, on the
server and in the browser alike. Turbopack's output (the folded `"hidden"`
className, an unconditional dock, and the unused call result) is the correct
compilation of that source.

The "workaround" in the original report, `const docked = isMobile && active && keyboardOpen`,
worked because it produces a real boolean. It was the fix all along.

## The fix

Compare the mode instead of testing its truthiness. `app/page.tsx` now does:

```tsx
const docked = resolveMode(true, active, true) === "dock";
```

TypeScript accepts a string as a condition, so the compiler doesn't catch this.
The type-aware lint rules `@typescript-eslint/strict-boolean-expressions` and
`@typescript-eslint/no-unnecessary-condition` do.

Thanks to the Next.js maintainer who pointed it out, and apologies for the noise.
