"use client";

import { TIME_ZONE } from "@/lib/moon";
import { useNow } from "@/lib/useNow";

export function ReplyTime() {
  const now = useNow();
  if (!now) return null;
  const hour = Number(new Date(now).toLocaleString("en-US", { timeZone: TIME_ZONE, hour: "numeric", hourCycle: "h23" }));
  if (hour < 7 || hour >= 23) return "It's late in New Delhi, so a reply may take until morning.";
  return `It's ${hour >= 18 ? "evening" : "daytime"} in New Delhi, a good time to write.`;
}
