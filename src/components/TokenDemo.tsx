"use client";

import { type CSSProperties, useState } from "react";

type Token = { text: string; bits: number; joined?: boolean };

const tokens: Token[] = [
  { text: "Early", bits: 3.4 },
  { text: "civil", bits: 4.2 },
  { text: "ization", bits: 0.1, joined: true },
  { text: "grew", bits: 2.6 },
  { text: "along", bits: 1.7 },
  { text: "rivers", bits: 1.2 },
  { text: "because", bits: 2.3 },
  { text: "irrig", bits: 2.9 },
  { text: "ation", bits: 0.1, joined: true },
  { text: "made", bits: 1.3 },
  { text: "farming", bits: 1.6 },
  { text: "reliable", bits: 2.8 },
];
const MOST = Math.max(...tokens.map((t) => t.bits));

function explain({ bits, joined }: Token) {
  if (joined) return "Already decided. The first half of the word left almost no other ending.";
  if (bits < 1.5) return "Fairly confident. The sentence so far points here.";
  if (bits < 3) return "Some doubt. A few other words would fit.";
  return "A commitment point. Many words could go here, and this choice steers the rest.";
}

export function TokenDemo() {
  const [picked, setPicked] = useState(1);
  const token = tokens[picked];

  return (
    <div className="demo">
      <h3>Try it: pick a token</h3>
      <div id="toks">
        {tokens.map((t, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === picked}
            className={[t.joined && "j", i === picked && "on"].filter(Boolean).join(" ")}
            style={{ "--h": (t.bits / MOST) * 100, "--c": t.bits > 2.7 ? "#fff" : "#2a0f18" } as CSSProperties}
            onClick={() => setPicked(i)}
          >
            {t.text}
          </button>
        ))}
      </div>
      <p id="tok" role="status">
        <strong>
          {token.text}: {token.bits} bits.
        </strong>{" "}
        {explain(token)}
      </p>
      <small>Darker means less certain. Sample values, to show the pattern.</small>
    </div>
  );
}
