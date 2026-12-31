"use client";

import { useActionState } from "react";
import { requestResume, type ResumeRequest } from "@/app/actions";
import { site } from "@/data/site";

const START: ResumeRequest = { status: "idle", contact: "" };

const mailto = (contact: string) =>
  `mailto:${site.email}?subject=${encodeURIComponent("Resume request")}&body=${encodeURIComponent(
    `Hi, could you send me your resume? You can reach me at ${contact}.`,
  )}`;

export function ResumeForm() {
  const [{ status, contact }, send, sending] = useActionState(requestResume, START);

  return (
    <form className="ask" id="resume" action={send}>
      <h3>Want my resume?</h3>
      {status !== "sent" && (
        <>
          <label htmlFor="contact">Leave your email or LinkedIn and I&apos;ll send it to you.</label>
          <div>
            <input
              id="contact"
              name="contact"
              type="text"
              required
              maxLength={200}
              autoCapitalize="none"
              autoComplete="email"
              spellCheck={false}
              placeholder="Email or LinkedIn URL"
              key={contact}
              defaultValue={contact}
              aria-invalid={status === "invalid"}
              aria-describedby="asked"
            />
            <button type="submit" disabled={sending}>{sending ? "Sending" : "Ask for it"}</button>
          </div>
          <input className="trap" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        </>
      )}
      <p id="asked" role="status">
        {status === "sent" && `Thanks. I'll send it to ${contact}.`}
        {status === "invalid" && "That doesn't look like an email or a LinkedIn profile link. Mind checking it?"}
        {status === "failed" && (
          <>
            That didn&apos;t go through. <a href={mailto(contact)}>Email me instead</a>
          </>
        )}
      </p>
    </form>
  );
}
