import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getPosts } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    { url: site.url },
    { url: `${site.url}/writing`, lastModified: posts[0]?.date },
    ...posts.map((post) => ({ url: `${site.url}/writing/${post.slug}`, lastModified: post.updated ?? post.date })),
  ];
}
