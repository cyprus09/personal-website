"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { ageAt, formatDate, phaseName } from "@/lib/moon";
import type { PostMeta } from "@/lib/posts";
import { PhaseIcon } from "./PhaseIcon";

/** Posts beside a moon that shows the phase from the day each one came out. */
export function PostList({ posts, before, after }: { posts: PostMeta[]; before?: ReactNode; after?: ReactNode }) {
  const [active, setActive] = useState(0);
  const shown = posts[active];
  const ageOf = (post: PostMeta) => ageAt(Date.parse(post.date));

  return (
    <div className="two">
      <div>
        {before}
        <div className="posts">
          {posts.map((post, i) => (
            <Link
              key={post.slug}
              href={`/writing/${post.slug}`}
              className={i === active ? "post on" : "post"}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <PhaseIcon age={ageOf(post)} />
              <h3>{post.title}</h3>
              <p>{post.subtitle}</p>
              <small>
                {formatDate(post.date)}, {post.minutes} min read
              </small>
            </Link>
          ))}
        </div>
        {after}
      </div>
      <div className="moonbox">
        <div className="slot" data-k="post" data-age={ageOf(shown)} />
        <p>
          {phaseName(ageOf(shown))} on {formatDate(shown.date)}
        </p>
      </div>
    </div>
  );
}
