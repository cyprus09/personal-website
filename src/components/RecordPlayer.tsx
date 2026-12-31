"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { tracks } from "@/data/shelf";

type Status = "idle" | "loading" | "playing" | "failed" | "none";

const MESSAGES: Record<Exclude<Status, "idle">, string> = {
  loading: "Finding the groove.",
  playing: "Playing a 30-second preview.",
  failed: "The preview didn't play.",
  none: "No preview for this one yet.",
};

export function RecordPlayer() {
  const [cued, setCued] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const audio = useRef<HTMLAudioElement | null>(null);

  const stop = () => {
    audio.current?.pause();
    audio.current = null;
  };
  useEffect(() => stop, []);

  const spinning = status === "loading" || status === "playing";

  const play = (i: number) => {
    stop();
    if (i === cued && spinning) return setStatus("idle");
    setCued(i);
    const { preview } = tracks[i];
    if (!preview) return setStatus("none");

    const player = new Audio(preview);
    audio.current = player;
    // A slow answer from an earlier click must not overwrite the record now playing.
    const report = (next: Status) => () => {
      if (audio.current === player) setStatus(next);
    };
    player.onended = report("idle");
    setStatus("loading");
    player.play().then(report("playing"), report("failed"));
  };

  return (
    <div className={spinning ? "two deck go" : "two deck"}>
      <div className="slot" data-k="disc" data-age={0.5} data-label={tracks[cued].art} data-playing={spinning}>
        <svg className="arm" viewBox="0 0 100 160" aria-hidden="true">
          <path d="M78 22V92L46 138" fill="none" stroke="#c9d2d6" strokeWidth="5" strokeLinejoin="round" />
          <path d="m49 128 10 7-15 19-10-7z" fill="#eef2f3" />
          <circle cx="78" cy="22" r="16" fill="#5d6f79" />
          <circle cx="78" cy="22" r="8" fill="#dfe6e8" />
          <path d="M71-6h14v16H71z" fill="#8d9ca4" />
        </svg>
      </div>
      <div>
        <p>Pick a record and the moon plays a little of it.</p>
        <div>
          {tracks.map((t, i) => {
            const on = i === cued && spinning;
            return (
              <button
                key={t.title}
                type="button"
                className={["track", i === cued && "cued", on && "go"].filter(Boolean).join(" ")}
                aria-label={`${on ? "Stop" : "Play"} ${t.title}, ${t.by}`}
                onClick={() => play(i)}
              >
                <Image src={t.art} alt="" width={72} height={72} />
                <span>
                  <strong>{t.title}</strong>
                  {t.by}
                </span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path className="pl" d="M7 4v16l13-8z" />
                  <path className="pa" d="M6 4h4v16H6zM14 4h4v16h-4z" />
                </svg>
              </button>
            );
          })}
        </div>
        <p id="now" role="status">
          {status !== "idle" && (
            <>
              {MESSAGES[status]} <a href={tracks[cued].link}>Hear it in full on {tracks[cued].service}</a>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
