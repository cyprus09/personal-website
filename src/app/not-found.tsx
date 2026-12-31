import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="view wrap fin lost">
      <div className="slot" data-k="lost" data-age={0.04} />
      <h1>New moon</h1>
      <p>There&apos;s nothing to see at this address. The page may have moved, or the link has a typo.</p>
      <Link className="more" href="/">Go home</Link>
    </main>
  );
}
