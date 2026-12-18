import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "@/components/IntentLink";
import { Calendar, Clock, ArrowLeft, Tag } from "lucide-react";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Reveal } from "@/components/motion/Reveal";
import type { Metadata } from "next";
import { generateArticleSchema } from "@/lib/seo";
import { portfolio } from "@/data/portfolio";
import remarkGfm from "remark-gfm";
import rehypePrismPlus from "rehype-prism-plus";
import { getMDXComponents } from "@/mdx-components";
import { BlogEngagement } from "@/components/blog/BlogEngagement";
import { ShareButton } from "@/components/blog/ShareButton";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  return {
    title: post.metadata.title,
    description: post.metadata.description,
    alternates: { canonical: `/blog/${slug}/` },
    openGraph: {
      url: `/blog/${slug}/`,
      title: post.metadata.title,
      description: post.metadata.description,
      type: "article",
      publishedTime: post.metadata.date,
      authors: [portfolio.identity.fullName],
      images: ["/images/share.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: post.metadata.title,
      description: post.metadata.description,
      images: ["/images/share.png"],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const readingTime = `${Math.ceil(post.content.split(/\s+/g).length / 200)} min read`;

  const articleSchema = generateArticleSchema({
    title: post.metadata.title,
    description: post.metadata.description,
    author: portfolio.identity.fullName,
    datePublished: post.metadata.date,
    image: portfolio.siteUrl + "/images/share.png",
    url: `${portfolio.siteUrl}/blog/${slug}/`,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <article className="py-16 sm:py-20">
        <div className="editorial-container">
          <Reveal>
            <Link
              href="/blog/"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--accent)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to all articles</span>
            </Link>

            <header className="mt-8">
              <div className="flex flex-wrap gap-2">
                {post.metadata.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]"
                  >
                    <Tag className="h-3 w-3" aria-hidden="true" />
                    {tag}
                  </span>
                ))}
              </div>

              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
                {post.metadata.title}
              </h1>

              <p className="mt-4 text-lg text-[var(--text-secondary)]">
                {post.metadata.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-6 text-sm text-[var(--text-secondary)]">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center font-semibold text-[var(--accent)]">
                    {portfolio.identity.fullName.charAt(0)}
                  </div>
                  <span className="font-medium text-[var(--text)]">
                    {portfolio.identity.fullName}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <time dateTime={post.metadata.date}>
                    {new Date(post.metadata.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                </div>

                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>{readingTime}</span>
                </div>

                <div className="sm:ml-auto">
                  <ShareButton
                    url={`${portfolio.siteUrl}/blog/${slug}/`}
                    title={post.metadata.title}
                    text={post.metadata.description}
                  />
                </div>
              </div>
            </header>

            {post.metadata.coverImage && (
              <div className="mt-10 overflow-hidden rounded-2xl border border-[var(--border)]">
                <Image
                  src={post.metadata.coverImage}
                  alt={post.metadata.title}
                  width={1200}
                  height={720}
                  className="h-auto w-full object-cover"
                />
              </div>
            )}

            <div className="mx-auto mt-12 max-w-3xl">
              <MDXRemote
                source={post.content}
                components={getMDXComponents()}
                options={{
                  mdxOptions: {
                    remarkPlugins: [remarkGfm],
                    rehypePlugins: [rehypePrismPlus],
                  },
                }}
              />
              <BlogEngagement slug={slug} />
            </div>

            <footer className="mt-16 border-t border-[var(--border)] pt-8">
              <div className="editorial-card bg-[var(--surface)] p-6">
                <h2 className="text-lg font-semibold text-[var(--text)]">
                  About the Author
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  {portfolio.identity.aboutSupporting}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href="/about/"
                    className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] transition hover:underline"
                  >
                    <span>Learn more about me</span>
                  </Link>
                  <a
                    href={portfolio.contact.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] transition hover:underline"
                  >
                    <span>Follow on GitHub</span>
                  </a>
                </div>
              </div>
            </footer>
          </Reveal>
        </div>
      </article>
    </>
  );
}
