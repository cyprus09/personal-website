"use client";

import { useRef, useState } from "react";
import { DAY, ageAt, clamp, litPercent, phaseName } from "@/lib/moon";
import { useNow } from "@/lib/useNow";
import { PhaseIcon } from "./PhaseIcon";
import { WaxingName } from "./WaxingName";

const TODAY = 14;
const DAYS = Array.from({ length: 30 }, (_, i) => i);

export function Hero() {
  const now = useNow();
  const [day, setDay] = useState(TODAY);
  const drag = useRef<{ x: number; day: number } | null>(null);

  const timeOf = (i: number) => now + (i - TODAY) * DAY;
  const age = ageAt(timeOf(day));

  return (
    <header className="hero wrap" id="top">
      <div>
        <WaxingName />
        <p className="lead">
          Software engineer in New Delhi, building product at <a href="https://www.sprinklr.com/">Sprinklr</a>.
        </p>
        <p id="read" aria-live="polite">
          {now > 0 && (
            <>
              <strong>
                {phaseName(age)}, about {litPercent(age)}% lit
              </strong>
              <br />
              {day === TODAY
                ? "Tonight. Drag the moon to move through the month."
                : new Date(timeOf(day)).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
            </>
          )}
        </p>
      </div>
      <div
        className="slot"
        data-k="hero"
        data-age={now ? age : undefined}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, day };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setDay(clamp(drag.current.day + Math.round((drag.current.x - e.clientX) / 22), 0, DAYS.length - 1));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      />
      <div className="month">
        <div id="strip" aria-hidden="true">
          {DAYS.map((i) => (
            <div key={i} className={i === day ? "on" : undefined}>
              <PhaseIcon age={now ? ageAt(timeOf(i)) : 0} />
              {now ? new Date(timeOf(i)).getDate() : "\u00a0"}
            </div>
          ))}
        </div>
        <input
          id="day"
          type="range"
          min={0}
          max={DAYS.length - 1}
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          aria-label="Move the moon through the month"
          aria-valuetext={now ? `${new Date(timeOf(day)).toDateString()}, ${phaseName(age)}` : undefined}
        />
      </div>
    </header>
  );
}
