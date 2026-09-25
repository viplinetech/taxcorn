import { prisma } from "@/lib/prisma";
import { TestimonialsManager } from "./testimonials-manager";

export default async function TestimonialsAdminPage() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { order: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Testimonials</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Shown on the homepage. Unpublish a quote to hide it without deleting it.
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
        }))}
      />
    </div>
  );
}
