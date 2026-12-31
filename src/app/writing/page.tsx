import type { Metadata } from "next";
import { PlainFooter } from "@/components/PlainFooter";
import { PostList } from "@/components/PostList";
import { site } from "@/data/site";
import { getPosts, toMeta } from "@/lib/posts";

const description = "Notes on how language models work inside, mostly from building the tools to look.";

export const metadata: Metadata = {
  title: "Writing",
  description,
  alternates: { canonical: "/writing", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { title: "Writing", description, url: "/writing", siteName: site.name, type: "website" },
};

export default async function Writing() {
  const posts = await getPosts();
  return (
    <>
      <main className="view wrap page">
        <h1>Writing</h1>
        <PostList
          posts={posts.map(toMeta)}
          before={<p>{description} Each post keeps the moon from the day it came out.</p>}
        />
      </main>
      <PlainFooter>
        <a href="/feed.xml">RSS</a> <a href={site.devto}>Also on dev.to</a>
      </PlainFooter>
    </>
  );
}
