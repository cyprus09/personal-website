"use client";

import { useLayoutEffect, useRef } from "react";
import { clamp, mix } from "@/lib/moon";
import { onFrame } from "@/lib/sky";

const WORDS = ["Mayank", "Pallai"];

/** Letters widen near the pointer and narrow away from it, while each row keeps its total width. */
export function WaxingName() {
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const h = heading.current!;
    const rows = [...h.children].map((row) =>
      [...row.children].map((el) => ({ el: el as HTMLElement, width: 100 })),
    );

    const fit = () => {
      for (const { el } of rows.flat()) el.style.fontStretch = "100%";
      h.style.fontSize = "100px";
      h.style.width = "max-content";
      const natural = h.offsetWidth;
      h.style.width = "";
      h.style.fontSize = `${Math.min((h.parentElement!.clientWidth / natural) * 92, innerHeight * 0.27)}px`;
    };

    fit();
    document.fonts.ready.then(fit);
    addEventListener("resize", fit);
    const stop = onFrame(({ time, calm, pointer }) => {
      if (calm || scrollY > innerHeight) return;
      rows.forEach((row, j) => {
        const n = row.length;
        const focus = pointer.moved
          ? clamp(pointer.x * 2) * (n - 1)
          : (n - 1) * (0.5 + 0.5 * Math.sin(time * 0.5 + j * 2.2));
        const pull = row.map((_, i) => Math.exp(-((i - focus) ** 2) / 2.6));
        const mean = pull.reduce((a, b) => a + b) / n;
        row.forEach((letter, i) => {
          letter.width = mix(letter.width, clamp(100 + (pull[i] - mean) * 88, 52, 150), 0.08);
          letter.el.style.fontStretch = `${letter.width.toFixed(1)}%`;
        });
      });
    });

    return () => {
      stop();
      removeEventListener("resize", fit);
    };
  }, []);

  return (
    <h1 id="name" ref={heading} aria-label={WORDS.join(" ")}>
      {WORDS.map((word) => (
        <span key={word} aria-hidden="true">
          {[...word].map((letter, i) => (
            <b key={i}>{letter}</b>
          ))}
        </span>
      ))}
    </h1>
  );
}
