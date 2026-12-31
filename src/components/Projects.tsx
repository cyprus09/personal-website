"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { onFrame } from "@/lib/sky";

const RAD = Math.PI / 180;

export function Projects() {
  const [open, setOpen] = useState(0);
  const pins = useRef<HTMLDivElement>(null);

  useLayoutEffect(
    () =>
      onFrame(({ moon, at }) => {
        const box = pins.current!;
        const visible = at === "map";
        box.style.opacity = visible ? "1" : "0";
        box.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        projects.forEach(({ lat, lon }, i) => {
          const c = Math.cos(lat * RAD);
          const turn = lon * RAD - moon.lo;
          const x = c * Math.sin(turn);
          const y = Math.sin(lat * RAD) * Math.cos(moon.la) - c * Math.cos(turn) * Math.sin(moon.la);
          (box.children[i] as HTMLElement).style.transform =
            `translate(${moon.x + x * moon.r}px,${moon.y - y * moon.r}px)`;
        });
      }),
    [],
  );

  return (
    <section className="sec wrap" id="projects">
      <h2>Landing sites</h2>
      <div className="two">
        <div>
          <div>
            {projects.map((p, i) => (
              <div className="site" key={p.repo} data-open={i === open ? "" : undefined}>
                <button type="button" aria-expanded={i === open} aria-controls={`site-${i}`} onClick={() => setOpen(i)}>
                  <h3>{p.name}</h3>
                  <small>{p.sea}</small>
                </button>
                <div className="fold" id={`site-${i}`}>
                  <div>
                    <p>{p.summary}</p>
                    <ul>
                      {p.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <a className="go" href={`${site.github}/${p.repo}`}>See the code</a>
                    {p.post && <Link className="go" href={`/writing/${p.post}`}>Read the series</Link>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <a className="more" href={site.github}>More on GitHub</a>
        </div>
        <div className="map">
          <div
            className="slot stick"
            data-k="map"
            data-age={0.44}
            data-lo={projects[open].lon * 0.55}
            data-la={projects[open].lat * 0.6}
          />
        </div>
      </div>
      <div id="pins" ref={pins} style={{ opacity: 0, visibility: "hidden" }}>
        {projects.map((p, i) => (
          <button
            key={p.repo}
            type="button"
            className={i === open ? "on" : undefined}
            aria-label={`${p.name}, ${p.sea}`}
            onClick={() => setOpen(i)}
          >
            <span className={p.lon > 0 ? "l" : undefined}>{p.sea}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
