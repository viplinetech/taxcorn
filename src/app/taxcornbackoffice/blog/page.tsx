import Link from "next/link";
import { Plus, Pencil, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DeletePostButton } from "./post-actions";

export default async function BlogAdminPage() {
  const posts = await prisma.blogPost.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      status: true,
      publishedAt: true,
      createdAt: true,
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Blog</h1>
          <p className="mt-1 text-sm text-muted-foreground">Write, edit and publish posts. Changes go live instantly, no redeploy.</p>
        </div>
        <Button asChild className="min-h-[44px] bg-brand-gradient text-white">
          <Link href="/taxcornbackoffice/blog/new">
            <Plus className="mr-1.5 h-4 w-4" /> New post
          </Link>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-3">Title</th>
              <th className="p-3">Category</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id} className="border-b border-border/50 last:border-0">
                <td className="p-3 font-medium">{post.title}</td>
                <td className="p-3 text-foreground/80">{post.category}</td>
                <td className="p-3">
                  {post.status === "PUBLISHED" ? (
                    <span className="rounded-full bg-[var(--forest)]/10 px-2 py-0.5 text-xs font-medium text-[var(--forest)]">
                      Published
                    </span>
                  ) : (
                    <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">Draft</span>
                  )}
                </td>
                <td className="p-3 text-muted-foreground">
                  {(post.publishedAt ?? post.createdAt).toLocaleDateString("en-GB")}
                </td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-1">
                    {post.status === "PUBLISHED" && (
                      <Button variant="ghost" size="icon" asChild aria-label="View live post">
                        <Link href={`/blog/${post.slug}`} target="_blank">
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" asChild aria-label="Edit post">
                      <Link href={`/taxcornbackoffice/blog/${post.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                    <DeletePostButton id={post.id} title={post.title} />
                  </div>
                </td>
              </tr>
            ))}
            {posts.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-muted-foreground/70">
                  No posts yet. Click &ldquo;New post&rdquo; to write your first one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
