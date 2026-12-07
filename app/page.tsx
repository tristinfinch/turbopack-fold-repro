"use client";

import { useState } from "react";

export type Mode = "dock" | "flow";

export function resolveMode(
  isMobile: boolean,
  active: boolean,
  keyboardOpen: boolean
): Mode {
  return isMobile && active && keyboardOpen ? "dock" : "flow";
}

export default function Page() {
  const [active, setActive] = useState(false);
  // Compare the mode. Both "dock" and "flow" are truthy strings, so using the
  // result directly as a condition always takes the first branch. That was the
  // bug this repo originally (and wrongly) reported against Turbopack.
  const docked = resolveMode(true, active, true) === "dock";
  return (
    <main>
      <button onClick={() => setActive((v) => !v)}>toggle</button>
      <div className={docked ? "hidden" : active ? "shown" : "dim"}>
        flow row
      </div>
      {docked ? <div data-dock="true">dock</div> : null}
    </main>
  );
}
