/**
 * Copies a post to dev.to, with your site named as the original so search engines rank yours.
 *
 *   npm run crosspost -- my-post           shows what would be sent
 *   npm run crosspost -- my-post --send    sends it
 *
 * A new post arrives on dev.to as an unpublished draft. A post that is already there
 * (it has `devto.id` at the top of its file) only has its canonical link updated.
 */
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import matter from "gray-matter";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const args = process.argv.slice(2);
const send = args.includes("--send");
const slug = args.find((arg) => !arg.startsWith("--"));
if (!slug) fail("Which post? For example: npm run crosspost -- entropy-tracker");

const file = ["md", "mdx"].map((ext) => `content/posts/${slug}.${ext}`).find(existsSync);
if (!file) fail(`There's no post called "${slug}" in content/posts.`);

const { data, content } = matter(await readFile(file, "utf8"));
if (data.draft) fail(`${file} is still marked as a draft.`);

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mayankpallai.vercel.app").replace(/\/$/, "");
const canonical = `${site}/writing/${slug}`;

/** dev.to can't run components or find files on this site, so drop the first and spell out the second. */
const forDevto = (markdown) =>
  markdown
    .split(/(^```[\s\S]*?^```)/m)
    .map((part) =>
      part.startsWith("```")
        ? part
        : part
            .replace(/^<[A-Z]\w*[^>]*\/>\s*$/gm, "")
            .replace(/(!\[[^\]]*\]\([^\s)]+)\s+"dark"\)/g, "$1)")
            .replace(/\]\(\/(?!\/)/g, `](${site}/`),
    )
    .join("")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const id = data.devto?.id;
const article = id
  ? { canonical_url: canonical }
  : {
      title: data.title,
      description: data.description,
      body_markdown: forDevto(content),
      tags: (data.tags ?? []).slice(0, 4).map((tag) => tag.toLowerCase().replace(/[^a-z0-9]/g, "")),
      canonical_url: canonical,
      published: false,
    };

console.log(id ? `Update canonical link on dev.to article ${id}` : "Create an unpublished draft on dev.to");
console.log(JSON.stringify(article, null, 2));
if (!send) {
  console.log("\nNothing was sent. Add --send to do it.");
  process.exit();
}

const key = process.env.DEVTO_API_KEY;
if (!key) fail("Add DEVTO_API_KEY to .env.local first.");

const live = await fetch(canonical).catch(() => null);
if (!live?.ok) fail(`${canonical} isn't live yet. Deploy first, or dev.to would point readers at a missing page.`);

const response = await fetch(`https://dev.to/api/articles${id ? `/${id}` : ""}`, {
  method: id ? "PUT" : "POST",
  headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/vnd.forem.api-v1+json" },
  body: JSON.stringify({ article }),
});
if (!response.ok) fail(`dev.to said ${response.status}: ${await response.text()}`);

const result = await response.json();
if (id) console.log(`\nDone. ${result.url} now points to ${canonical}`);
else {
  console.log(`\nDraft created. Review and publish it at https://dev.to/dashboard`);
  console.log(`Then add this to the top of ${file}:\n\ndevto:\n  id: ${result.id}\n  url: ${result.url}`);
}
