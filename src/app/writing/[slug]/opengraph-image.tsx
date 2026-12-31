import { site } from "@/data/site";
import { ageAt } from "@/lib/moon";
import { asSentence, getPost, getPosts } from "@/lib/posts";
import { shareImage, shareSize } from "@/lib/shareImage";

export const size = shareSize;
export const contentType = "image/png";
export const alt = "Post title beside the moon from the day it was published";

export const generateStaticParams = async () => (await getPosts()).map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  if (!post) return new Response(null, { status: 404 });
  return shareImage({ title: post.title, detail: `${asSentence(post.subtitle)} By ${site.name}.`, age: ageAt(Date.parse(post.date)) });
}
