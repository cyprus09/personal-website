"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { flyMoon, startSky } from "@/lib/sky";

export function Sky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  // Painting the moon's surface keeps the GPU busy for a moment, so let the text appear first.
  useEffect(() => {
    let stop = () => {};
    const timer = setTimeout(() => (stop = startSky(canvas.current!)), 60);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, []);
  useLayoutEffect(() => flyMoon(), [pathname]);

  return <canvas id="sky" ref={canvas} aria-hidden="true" />;
}
