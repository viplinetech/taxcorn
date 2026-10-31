import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB (before processing; favicon/og output is much smaller)
const ALLOWED_TYPES = ["image/png", "image/svg+xml", "image/webp", "image/jpeg"];
// Deliberately outside /public: Next.js caches which files exist under public/ at
// server startup, so an upload written there wouldn't be servable until a restart.
// Files here are served fresh on every request by /api/branding/logo/[filename].
const UPLOAD_DIR = path.join(process.cwd(), "storage", "branding");

type Variant = "light" | "dark" | "favicon" | "og";

async function requireStaffApi() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPPORT") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}

// Wraps a single PNG as a minimal, valid .ico container. Every modern browser (and
// Windows itself) accepts a PNG-in-ICO this way - there's no need for the old
// multi-resolution BMP format a full icon toolchain would produce.
function pngToIco(png: Buffer, size: number): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image

  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); // width (0 means 256)
  entry.writeUInt8(size >= 256 ? 0 : size, 1); // height (0 means 256)
  entry.writeUInt8(0, 2); // color count
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(png.length, 8); // size of image data
  entry.writeUInt32LE(22, 12); // offset (6 header + 16 entry)

  return Buffer.concat([header, entry, png]);
}

export async function POST(request: Request) {
  const { session, error } = await requireStaffApi();
  if (error) return error;

  const formData = await request.formData();
  const variant = formData.get("variant") as Variant | null;
  const file = formData.get("file");

  if (variant !== "light" && variant !== "dark" && variant !== "favicon" && variant !== "og") {
    return NextResponse.json({ error: "variant must be 'light', 'dark', 'favicon' or 'og'" }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Only PNG, JPEG, SVG or WEBP images are accepted" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const sourceBytes = Buffer.from(await file.arrayBuffer());

  let filename: string;
  let field: "lightLogoUrl" | "darkLogoUrl" | "faviconUrl" | "ogImageUrl";
  let outputBytes: Buffer;

  if (variant === "light" || variant === "dark") {
    // Logos are shown at whatever size and format the admin provides - used directly.
    const ext = file.type === "image/png" ? "png" : file.type === "image/svg+xml" ? "svg" : file.type === "image/jpeg" ? "jpg" : "webp";
    filename = `${variant}-${Date.now()}.${ext}`;
    outputBytes = sourceBytes;
    field = variant === "light" ? "lightLogoUrl" : "darkLogoUrl";
  } else if (variant === "favicon") {
    // Normalise to a single 256x256 PNG wrapped as .ico - works as the browser tab
    // icon, bookmark icon and (on most platforms) the PWA/home-screen icon alike.
    // density is raised for SVG sources so rasterising to 256px stays crisp.
    const png = await sharp(sourceBytes, { density: 384 })
      .resize(256, 256, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    outputBytes = pngToIco(png, 256);
    filename = `favicon-${Date.now()}.ico`;
    field = "faviconUrl";
  } else {
    // Open Graph / Twitter Card preview image. 1200x630 is the size every major
    // platform (Facebook, LinkedIn, X/Twitter, WhatsApp, Slack, iMessage) expects;
    // anything else gets cropped or padded oddly by at least one of them. Flattened
    // onto white since transparency isn't supported in the JPEG these platforms cache.
    outputBytes = await sharp(sourceBytes, { density: 384 })
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .resize(1200, 630, { fit: "cover", position: "centre" })
      .jpeg({ quality: 85 })
      .toBuffer();
    filename = `og-${Date.now()}.jpg`;
    field = "ogImageUrl";
  }

  await writeFile(path.join(UPLOAD_DIR, filename), outputBytes);
  const publicUrl = `/api/branding/logo/${filename}`;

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
