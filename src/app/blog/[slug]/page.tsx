import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";

export const revalidate = 0;

function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function readTime(html: string) {
  const words = html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!post) {
    const t = await getTranslations("blog");
    return { title: t("post.notFoundTitle") };
  }
  return { title: `${post.title} | TaxCorn Blog`, description: post.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, status: "PUBLISHED" }, include: { author: true } });
  if (!post) notFound();
  const t = await getTranslations("blog");

  const related = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED", slug: { not: post.slug } },
    orderBy: { publishedAt: "desc" },
    take: 2,
    select: { slug: true, title: true, excerpt: true },
  });

  return (
    <div className="flex flex-1 flex-col">
      <PublicHeader />
      <main className="flex-1">
        <article className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-navy/70 hover:text-navy dark:text-white/70 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t("post.backToBlog")}
            </Link>

            <Badge className="mt-6 w-fit bg-teal/10 text-navy dark:text-white hover:bg-teal/10">
              {post.category}
            </Badge>
            <h1 className="mt-4 font-heading text-3xl font-bold leading-tight text-navy dark:text-white sm:text-4xl">
              {post.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4" aria-hidden="true" />
                {post.author?.name ?? "TaxCorn Team"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {formatDate(post.publishedAt ?? post.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {readTime(post.contentHtml)}
              </span>
            </div>

            {post.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.coverImage} alt={post.title} className="mt-8 w-full rounded-2xl object-cover" />
            )}

            <div className="blog-content mt-10" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
          </div>
        </article>

        {related.length > 0 && (
          <section className="bg-card px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl">
              <h2 className="font-heading text-xl font-semibold text-navy dark:text-white">
                {t("post.relatedHeading")}
              </h2>
              <div className="mt-6 flex flex-col gap-4">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/blog/${r.slug}`}
                    className="group flex flex-col rounded-2xl border border-border p-4 shadow-sm transition-brand hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <span className="font-heading text-base font-semibold text-navy dark:text-white group-hover:text-teal transition-colors">
                      {r.title}
                    </span>
                    <span className="mt-1 text-sm text-muted-foreground">
                      {r.excerpt}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
