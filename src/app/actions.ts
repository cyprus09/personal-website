"use server";

import { headers } from "next/headers";
import { site } from "@/data/site";

export type ResumeRequest = { status: "idle" | "sent" | "invalid" | "failed"; contact: string };

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const LINKEDIN = /^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/?#<>"]+\/?([?#]\S*)?$/i;

// A light brake on repeat sends. It lives in memory, so each server instance counts on its own.
const LIMIT = 3;
const HOUR = 36e5;
const recent = new Map<string, number[]>();

function tooMany(visitor: string) {
  const now = Date.now();
  for (const [key, times] of recent) if (now - times[times.length - 1] > HOUR) recent.delete(key);
  const times = (recent.get(visitor) ?? []).filter((time) => now - time < HOUR);
  if (times.length >= LIMIT) return true;
  recent.set(visitor, [...times, now]);
  return false;
}

/** Emails me who asked for the resume, so I can send it to them myself. */
export async function requestResume(_: ResumeRequest, form: FormData): Promise<ResumeRequest> {
  const contact = String(form.get("contact") ?? "").trim().slice(0, 200);
  // People can't see this field, so only bots fill it in. Let them think it worked.
  if (form.get("website")) return { status: "sent", contact };

  const isEmail = EMAIL.test(contact);
  if (!isEmail && !LINKEDIN.test(contact)) return { status: "invalid", contact };

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("Resume request not sent: RESEND_API_KEY is not set");
    return { status: "failed", contact };
  }
  const visitor = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (tooMany(visitor)) return { status: "failed", contact };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Website <onboarding@resend.dev>",
        to: process.env.RESUME_REQUESTS_TO || site.email,
        subject: "Someone asked for your resume",
        text: `${contact}\n\nThey asked through the form on ${site.url}.`,
        ...(isEmail && { reply_to: contact }),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return { status: "sent", contact };
    console.error("Resume request not sent: Resend answered", response.status);
  } catch (error) {
    console.error("Resume request not sent:", error instanceof Error ? error.name : "unknown error");
  }
  return { status: "failed", contact };
}
