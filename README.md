# Turbopack (Next 16.4.6) folds a conditional fed by a boolean-helper call — result discarded, truthy branch baked

Minimal repro for [vercel/next.js#102909](https://github.com/vercel/next.js/issues/102909).

## Reproduce

```bash
pnpm install
pnpm build
```

Then inspect `.next/static/chunks/*.js` — the chunk containing `data-dock` contains:

```js
function i(e,t,o){return e&&t&&o?"dock":"flow"}e.s(["default",0,function(){let[e,c]=(0,o.useState)(!1);return i(!0,e,!0),(0,t.jsxs)("main",{children:[(0,t.jsx)("button",{onClick:()=>c(e=>!e),children:"toggle"}),(0,t.jsx)("div",{className:"hidden",children:"flow row"}),(0,t.jsx)("div",{"data-dock":"true",children:"dock"})]})},"resolveMode",0,i])
```

## Expected

`active` is `useState(false)`. The source renders `class="dim"` and **no** dock div on first paint; clicking **toggle** flips `active`, so the className alternates `shown`/`dim` and the dock div appears/disappears.

## Actual

1. The `resolveMode(true, active, true)` call is emitted as a **dead statement** (`i(!0,e,!0),`) — its result is discarded even though it is consumed by two conditional render sites.
2. The className ternary is **constant-folded to `"hidden"`** (the truthy branch); `"shown"`/`"dim"` never appear in the chunk.
3. The `data-dock` div renders **unconditionally**.

The baked output corresponds to `docked === true` even though the state variable makes that unknowable at compile time. The **SSR'd first paint is wrong too**: `.next/server/app/index.html` contains `<div class="hidden">` and the always-rendered dock div instead of `class="dim"` + no dock div. The toggle button still flips state, but nothing in the render depends on it.

## Notes

- Making the helper non-exported does not change the fold (the call is inlined and folded anyway).
- Workaround: inline the expression at the use site (`const docked = isMobile && active && keyboardOpen;`) — the conditional then compiles correctly.
- Versions: next 16.4.6 (Turbopack default `next build`), react/react-dom 19.2.1, node 24.22.0, Windows 11; also reproduced by a clean Docker build on Linux.
