"use client";

import { type ComponentProps, useRef, useState } from "react";

export function CodeBlock(props: ComponentProps<"pre">) {
  const pre = useRef<HTMLPreElement>(null);
  const [label, setLabel] = useState("Copy");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pre.current?.textContent ?? "");
      setLabel("Copied");
    } catch {
      setLabel("Select to copy");
    }
    setTimeout(() => setLabel("Copy"), 2000);
  };

  return (
    <div className="code">
      <button type="button" onClick={copy}>{label}</button>
      <pre {...props} ref={pre} />
    </div>
  );
}
