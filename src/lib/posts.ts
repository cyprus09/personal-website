import "server-only";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";

const FOLDER = path.join(process.cwd(), "content/posts");
const WORDS_PER_MINUTE = 240;

export type PostMeta = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  updated?: string;
  tags: string[];
  minutes: number;
  devtoUrl?: string;
};

export type Post = PostMeta & { body: string; format: "md" | "mdx" };

const REQUIRED = ["title", "subtitle", "description", "date"] as const;

async function readPost(file: string): Promise<(Post & { draft: boolean })> {
  const { data, content } = matter(await readFile(path.join(FOLDER, file), "utf8"));
  const missing = REQUIRED.filter((key) => !data[key]);
  if (missing.length) throw new Error(`content/posts/${file} needs ${missing.join(", ")} at the top of the file`);

  const { name, ext } = path.parse(file);
  return {
    slug: name,
    title: data.title,
    subtitle: data.subtitle,
    description: data.description,
    date: new Date(data.date).toISOString(),
    updated: data.updated && new Date(data.updated).toISOString(),
    tags: data.tags ?? [],
    minutes: Math.max(1, Math.round(content.split(/\s+/).length / WORDS_PER_MINUTE)),
    devtoUrl: data.devto?.url,
    draft: Boolean(data.draft),
    body: content,
    format: ext === ".mdx" ? "mdx" : "md",
  };
}

/** Every post, newest first. Posts marked `draft: true` only show up in development. */
export const getPosts = cache(async (): Promise<Post[]> => {
  const files = (await readdir(FOLDER)).filter((file) => /\.mdx?$/.test(file));
  const posts = await Promise.all(files.map(readPost));
  return posts
    .filter((post) => !post.draft || process.env.NODE_ENV === "development")
    .sort((a, b) => b.date.localeCompare(a.date));
});

export const getPost = async (slug: string) => (await getPosts()).find((post) => post.slug === slug);

/** Drops the body, so client components aren't sent whole posts. */
export const toMeta = ({ slug, title, subtitle, description, date, updated, tags, minutes, devtoUrl }: Post): PostMeta => ({
  slug, title, subtitle, description, date, updated, tags, minutes, devtoUrl,
});

/** Adds a full stop, unless the text already ends in punctuation. */
export const asSentence = (text: string) => (/[.?!]$/.test(text) ? text : `${text}.`);
