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
  const docked = resolveMode(true, active, true);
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
