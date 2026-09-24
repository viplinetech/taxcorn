import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import DOMPurify from "isomorphic-dompurify";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

async function requireStaff() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

const postSchema = z.object({
  title: z.string().min(3).max(300),
  slug: z
    .string()
    .min(3)
    .max(300)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers and hyphens only"),
  excerpt: z.string().min(3).max(500),
  category: z.string().min(1).max(60),
  coverImage: z.string().max(500).nullable().optional(),
  contentHtml: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

export async function GET() {
  const { error } = await requireStaff();
  if (error) return error;

  const posts = await prisma.blogPost.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      status: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      author: { select: { name: true, email: true } },
    },
  });
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const { session, error } = await requireStaff();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid post data" }, { status: 400 });
  }
  const data = parsed.data;

  const existing = await prisma.blogPost.findUnique({ where: { slug: data.slug } });
  if (existing) {
    return NextResponse.json({ error: "That slug is already in use." }, { status: 409 });
  }

  const post = await prisma.blogPost.create({
    data: {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      category: data.category,
      coverImage: data.coverImage || null,
      contentHtml: DOMPurify.sanitize(data.contentHtml),
      status: data.status,
      authorId: session!.user.id,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
    },
  });

  await logAudit({
    userId: session!.user.id,
    action: "BLOG_POST_CREATED",
    endpoint: "/api/staff/blog",
    responseCode: 200,
  });

  return NextResponse.json({ post });
}
