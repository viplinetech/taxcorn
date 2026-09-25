import { prisma } from "@/lib/prisma";
import { TestimonialsManager } from "./testimonials-manager";

export default async function TestimonialsAdminPage() {
  const testimonials = await prisma.testimonial.findMany({
    orderBy: { order: "asc" },
    include: { user: { select: { email: true } } },
  });
  const pendingCount = testimonials.filter((t) => t.userId && !t.published).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Testimonials</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Shown on the homepage. Unpublish a quote to hide it without deleting it.
          {pendingCount > 0 && (
            <span className="ml-2 font-medium text-[var(--info)]">
              {pendingCount} customer submission{pendingCount === 1 ? "" : "s"} awaiting review.
            </span>
          )}
        </p>
      </div>
      <TestimonialsManager
        initial={testimonials.map((t) => ({
          id: t.id,
          name: t.name,
          role: t.role,
          quote: t.quote,
          rating: t.rating,
          published: t.published,
          order: t.order,
          submitterEmail: t.user?.email ?? null,
        }))}
      />
    </div>
  );
}
