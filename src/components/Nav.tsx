"use client";

import Link from "next/link";
import { TIME_ZONE, ageAt } from "@/lib/moon";
import { useNow } from "@/lib/useNow";
import { PhaseIcon } from "./PhaseIcon";

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("mode", next);
  } catch {
    // Private windows can refuse storage; the switch still works for this visit.
  }
}

export function Nav() {
  const now = useNow();
  const time =
    now &&
    new Date(now).toLocaleTimeString("en-US", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" });

  return (
    <nav className="bar" aria-label="Main">
      <Link className="home" href="/#top" aria-label="Home">
        <PhaseIcon age={now ? ageAt(now) : 0.5} />
        <span>Home</span>
      </Link>
      <Link href="/#work">Work</Link>
      <Link href="/#projects">Projects</Link>
      <Link href="/#writing">Writing</Link>
      <Link className="x" href="/#after">After dark</Link>
      <Link href="/#hello">Contact</Link>
      <time>{time ? `New Delhi ${time}` : "New Delhi"}</time>
      <button id="mode" type="button" aria-label="Switch between day and night" onClick={toggleTheme}>
        <i />
      </button>
    </nav>
  );
}
