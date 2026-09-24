import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

const MAX_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ["image/png", "image/svg+xml", "image/webp"];
// Deliberately outside /public: Next.js caches which files exist under public/ at
// server startup, so an upload written there wouldn't be servable until a restart.
// Files here are served fresh on every request by /api/branding/logo/[filename].
const UPLOAD_DIR = path.join(process.cwd(), "storage", "branding");

async function requireStaffApi() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

export async function POST(request: Request) {
  const { session, error } = await requireStaffApi();
  if (error) return error;

  const formData = await request.formData();
  const variant = formData.get("variant"); // "light" | "dark"
  const file = formData.get("file");

  if (variant !== "light" && variant !== "dark") {
    return NextResponse.json({ error: "variant must be 'light' or 'dark'" }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Only PNG, SVG or WEBP logos are accepted" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File must be under 2MB" }, { status: 400 });
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const ext = file.type === "image/png" ? "png" : file.type === "image/svg+xml" ? "svg" : "webp";
  const filename = `${variant}-${Date.now()}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, filename), bytes);

  const publicUrl = `/api/branding/logo/${filename}`;
  const field = variant === "light" ? "lightLogoUrl" : "darkLogoUrl";

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: { id: "default", [field]: publicUrl, updatedById: session!.user.id },
    update: { [field]: publicUrl, updatedById: session!.user.id },
  });

  await logAudit({
    userId: session!.user.id,
    action: `BRANDING_LOGO_UPDATED_${variant.toUpperCase()}`,
    endpoint: "/api/staff/branding",
    responseCode: 200,
  });

  return NextResponse.json({ url: publicUrl });
}
