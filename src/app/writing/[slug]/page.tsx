import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlainFooter } from "@/components/PlainFooter";
import { ReadingMoon } from "@/components/ReadingMoon";
import { site } from "@/data/site";
import { renderPost } from "@/lib/markdown";
import { ageAt, formatDate, phaseName } from "@/lib/moon";
import { asSentence, getPost, getPosts } from "@/lib/posts";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = async () => (await getPosts()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const url = `/writing/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: site.name,
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [site.url],
      tags: post.tags,
    },
  };
}

const titleSize = (title: string) => (title.length > 40 ? "long" : title.length > 20 ? "mid" : undefined);

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const posts = await getPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();

  const post = posts[index];
  const newer = posts[index - 1];
  const { content, headings } = await renderPost(post);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    keywords: post.tags.join(", "),
    mainEntityOfPage: `${site.url}/writing/${post.slug}`,
    author: { "@type": "Person", name: site.name, url: site.url },
  };

  return (
    <>
      <main className="view">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
        <article className="wrap art">
          <header>
            <p>
              <Link href="/writing">All writing</Link>
            </p>
            <h1 className={titleSize(post.title)}>{post.title}</h1>
            <p>
              <time dateTime={post.date}>{formatDate(post.date)}</time>, under a{" "}
              {phaseName(ageAt(Date.parse(post.date))).toLowerCase()}. {post.minutes} min read.
            </p>
            <p>
              {asSentence(post.subtitle)}{post.devtoUrl && <> <a href={post.devtoUrl}>Also on dev.to</a></>}
            </p>
          </header>
          <ReadingMoon key={slug} minutes={post.minutes} headings={headings} />
          <div className="body" id="body">{content}</div>
        </article>
        <section className="wrap fin">
          <div className="slot" data-k="fin" data-age={0.5} />
          <h2>{newer ? newer.title : "You're all caught up"}</h2>
          <p>{newer ? newer.subtitle : "That was the newest post."}</p>
          <Link className="more" href={newer ? `/writing/${newer.slug}` : "/writing"}>
            {newer ? "Read next" : "All posts"}
          </Link>
        </section>
      </main>
      <PlainFooter>
        <Link href="/writing">All writing</Link>
      </PlainFooter>
    </>
  );
}
