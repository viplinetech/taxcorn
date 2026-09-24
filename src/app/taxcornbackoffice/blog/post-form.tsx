"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RichTextEditor } from "./rich-text-editor";

export type BlogPostFormValues = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  coverImage: string | null;
  contentHtml: string;
  status: "DRAFT" | "PUBLISHED";
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PostForm({ initial }: { initial?: BlogPostFormValues }) {
  const router = useRouter();
  const isEdit = !!initial?.id;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(isEdit);
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [category, setCategory] = useState(initial?.category ?? "General");
  const [coverImage, setCoverImage] = useState<string | null>(initial?.coverImage ?? null);
  const [contentHtml, setContentHtml] = useState(initial?.contentHtml ?? "");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);

  function handleTitleChange(next: string) {
    setTitle(next);
    if (!slugEdited) setSlug(slugify(next));
  }

  async function handleCoverUpload(file: File) {
    setUploadingCover(true);
    const formData = new FormData();
    formData.set("file", file);
    const res = await fetch("/api/staff/blog/upload-image", { method: "POST", body: formData });
    setUploadingCover(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Cover image upload failed.");
      return;
    }
    const { url } = await res.json();
    setCoverImage(url);
  }

  async function handleSave(status: "DRAFT" | "PUBLISHED") {
    if (!title.trim() || !slug.trim() || !excerpt.trim() || !contentHtml.trim() || contentHtml === "<p></p>") {
      toast.error("Title, slug, excerpt and post content are all required.");
      return;
    }
    setSaving(true);
    const payload = { title, slug, excerpt, category, coverImage, contentHtml, status };
    const res = await fetch(isEdit ? `/api/staff/blog/${initial!.id}` : "/api/staff/blog", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't save post.");
      return;
    }
    toast.success(status === "PUBLISHED" ? "Post published." : "Draft saved.");
    router.push("/taxcornbackoffice/blog");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Title</Label>
          <Input value={title} onChange={(e) => handleTitleChange(e.target.value)} placeholder="Post title" className="h-11" />
        </div>
        <div className="space-y-1.5">
          <Label>Slug</Label>
          <Input
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(slugify(e.target.value));
            }}
            placeholder="post-url-slug"
            className="h-11 font-mono text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. VAT, MTD, General" className="h-11" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Excerpt</Label>
          <Textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="A short summary shown on the blog listing page"
            rows={2}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Cover image</Label>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleCoverUpload(file);
            e.target.value = "";
          }}
        />
        {coverImage ? (
          <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverImage} alt="Cover" className="h-40 w-full object-cover" />
            <button
              type="button"
              onClick={() => setCoverImage(null)}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              aria-label="Remove cover image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => coverInputRef.current?.click()}
            disabled={uploadingCover}
            className="flex h-28 w-full max-w-sm items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-sm text-muted-foreground hover:bg-muted"
          >
            {uploadingCover ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            {uploadingCover ? "Uploading…" : "Upload cover image"}
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        <Label>Content</Label>
        <RichTextEditor value={contentHtml} onChange={setContentHtml} uploading={uploadingImage} setUploading={setUploadingImage} />
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <Button onClick={() => handleSave("PUBLISHED")} disabled={saving} className="min-h-[44px] bg-brand-gradient text-white">
          {saving ? "Saving…" : "Publish"}
        </Button>
        <Button onClick={() => handleSave("DRAFT")} disabled={saving} variant="outline" className="min-h-[44px]">
          Save as draft
        </Button>
      </div>
    </div>
  );
}
