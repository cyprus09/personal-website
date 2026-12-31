import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { evaluate } from "@mdx-js/mdx";
import type { Element, ElementContent, Root } from "hast";
import { imageSize } from "image-size";
import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import * as runtime from "react/jsx-runtime";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { createHighlighter } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { CodeBlock } from "@/components/CodeBlock";
import { TokenDemo } from "@/components/TokenDemo";
import type { Post } from "./posts";

export type Heading = { id: string; text: string };

const isElement = (node: ElementContent | Root["children"][number], tag: string): node is Element =>
  node.type === "element" && node.tagName === tag;

const textOf = (node: ElementContent): string =>
  node.type === "text" ? node.value : node.type === "element" ? node.children.map(textOf).join("") : "";

/** Collects section titles for the contents list, and turns lone images into sized figures. */
function rehypePost(headings: Heading[]) {
  return () => async (tree: Root) => {
    for (const node of tree.children) {
      if (isElement(node, "h2")) {
        headings.push({ id: String(node.properties.id), text: textOf(node).replace(/^[\d.]+\s+/, "") });
      }
      if (isElement(node, "p") && node.children.length === 1 && isElement(node.children[0], "img")) {
        const { properties } = node.children[0];
        node.tagName = "figure";
        node.properties.className = [properties.title === "dark" ? "fig dark" : "fig"];
        delete properties.title;
        const src = String(properties.src);
        if (src.startsWith("/")) {
          const { width, height } = imageSize(await readFile(path.join(process.cwd(), "public", src)));
          Object.assign(properties, { width, height });
        }
      }
    }
  };
}

// Shiki's default engine needs a newer Node than Next.js does, so use the JavaScript one.
const getHighlighter: typeof createHighlighter = (options) =>
  createHighlighter({ ...options, engine: createJavaScriptRegexEngine() });

const components = {
  a: ({ href = "", ...props }: ComponentProps<"a">) =>
    href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} {...props} />,
  img: ({ src, alt = "", width, height }: ComponentProps<"img">) =>
    width && height ? (
      <Image src={String(src)} alt={alt} width={Number(width)} height={Number(height)} sizes="(max-width: 820px) 100vw, 720px" />
    ) : (
      // Images hosted elsewhere have no known size, so they skip the optimiser.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} loading="lazy" />
    ),
  pre: CodeBlock,
  table: (props: ComponentProps<"table">) => (
    <div className="scroll" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  ),
  TokenDemo,
};

export async function renderPost(post: Post) {
  const headings: Heading[] = [];
  const { default: Content } = await evaluate(post.body, {
    ...runtime,
    format: post.format,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      rehypePost(headings),
      [
        rehypePrettyCode,
        { theme: "github-dark-dimmed", keepBackground: false, bypassInlineCode: true, defaultLang: "plaintext", getHighlighter },
      ],
    ],
  });
  return { content: <Content components={components} />, headings };
}
