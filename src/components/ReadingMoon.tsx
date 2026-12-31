"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Heading } from "@/lib/markdown";
import { clamp } from "@/lib/moon";
import { onFrame } from "@/lib/sky";
import { PhaseIcon } from "./PhaseIcon";

const STEPS = 40;

/** The moon fills as you read. Sits beside the post, with its contents list. */
export function ReadingMoon({ minutes, headings }: { minutes: number; headings: Heading[] }) {
  const slot = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const body = document.getElementById("body")!;
    const sections = [...body.querySelectorAll("h2")];
    return onFrame(() => {
      const box = body.getBoundingClientRect();
      const progress = scrollY < 20 ? 0 : clamp((innerHeight * 0.55 - box.top) / box.height);
      slot.current!.dataset.age = String(progress / 2);
      setStep(progress === 1 ? STEPS : Math.min(STEPS - 1, Math.round(progress * STEPS)));
      setActive(Math.max(0, sections.findLastIndex((h) => h.getBoundingClientRect().top < innerHeight / 2)));
    });
  }, []);

  const progress = step / STEPS;
  const left = progress === 1 ? "Finished" : `${Math.ceil(minutes * (1 - progress))} min left`;

  return (
    <>
      <aside>
        <div className="slot" ref={slot} data-k="read" data-age={0} />
        <p>{left}</p>
        <nav className="toc" aria-label="In this post">
          {headings.map((h, i) => (
            <a key={h.id} href={`#${h.id}`} className={i === active ? "on" : undefined}>
              {h.text}
            </a>
          ))}
        </nav>
      </aside>
      <button id="top2" type="button" hidden={progress === 1} aria-label="Back to the top" onClick={() => scrollTo(0, 0)}>
        <PhaseIcon age={progress / 2} />
        {left}
      </button>
    </>
  );
}
