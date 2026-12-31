import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { litPath } from "./moon";

export const shareSize = { width: 1200, height: 630 };

/** The card shown when a link is shared: a title beside the moon at a given phase. */
export async function shareImage({ title, detail, age }: { title: string; detail: string; age: number }) {
  const font = await readFile(path.join(process.cwd(), "assets/anybody-800.ttf"));
  const fontSize = title.length > 40 ? 58 : title.length > 20 ? 76 : 100;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 72px",
          color: "#f4f0e7",
          background: "linear-gradient(#071319, #1b3a4b)",
          fontFamily: "Anybody",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 660 }}>
          <div style={{ fontSize, lineHeight: 1.02 }}>{title}</div>
          <div style={{ fontSize: 28, marginTop: 32, color: "#c3cdd1", lineHeight: 1.3 }}>{detail}</div>
        </div>
        <svg width="340" height="340" viewBox="-10 -10 20 20">
          <circle r="10" fill="#22404f" />
          <path d={litPath(age)} fill="#f4f0e7" />
        </svg>
      </div>
    ),
    { ...shareSize, fonts: [{ name: "Anybody", data: font, weight: 800 }] },
  );
}
