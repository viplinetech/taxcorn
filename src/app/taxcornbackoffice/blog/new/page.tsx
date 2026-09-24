import { PostForm } from "../post-form";

export default function NewBlogPostPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">New post</h1>
        <p className="mt-1 text-sm text-muted-foreground">Publish immediately or save as a draft to finish later.</p>
      </div>
      <PostForm />
    </div>
  );
}
