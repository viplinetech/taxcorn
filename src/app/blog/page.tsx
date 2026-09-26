import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Calendar } from "lucide-react";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { NewsletterForm } from "./newsletter-form";

export const metadata: Metadata = {
  title: "Blog | TaxCorn",
  description:
    "Plain-English guides on VAT, Income Tax, Corporation Tax and Making Tax Digital from the TaxCorn team.",
};

export const revalidate = 0;

function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default async function BlogPage() {
  const t = await getTranslations("blog");
  const posts = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    select: { slug: true, title: true, excerpt: true, category: true, coverImage: true, publishedAt: true, createdAt: true },
  });

  return (
    <div className="flex flex-1 flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-bold text-navy dark:text-white sm:text-5xl">
              {t("hero.title")}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("hero.subtitle")}
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="group">
                <Card className="h-full overflow-hidden rounded-2xl border-border shadow-sm transition-brand hover:-translate-y-1 hover:shadow-lg">
                  {post.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={post.coverImage} alt={post.title} className="h-40 w-full object-cover" />
                  )}
                  <CardContent className="flex h-full flex-col gap-3 p-6">
                    <Badge className="w-fit bg-teal/10 text-navy dark:text-white hover:bg-teal/10">
                      {post.category}
                    </Badge>
                    <h2 className="font-heading text-lg font-semibold text-navy dark:text-white group-hover:text-teal transition-colors">
                      {post.title}
                    </h2>
                    <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDate(post.publishedAt ?? post.createdAt)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-navy dark:text-white">
                      {t("readMore")}{" "}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {posts.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground">No posts published yet - check back soon.</p>
            )}
          </div>
        </section>

        {/* Newsletter signup */}
        <section className="bg-navy-gradient px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center text-white">
            <h2 className="font-heading text-2xl font-bold sm:text-3xl">
              {t("newsletter.heading")}
            </h2>
            <p className="mt-3 text-white/70">
              {t("newsletter.subtitle")}
            </p>
            <NewsletterForm />
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
