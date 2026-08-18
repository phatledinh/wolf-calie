import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PageHeader,
  Panel,
} from "@/components/admin/ui-kit";
import { Field } from "@/components/admin/form-kit";
import { posts, type PostStatus } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/posts/$id/edit")({
  head: () => ({
    meta: [{ title: "Chỉnh sửa bài viết — Wolf Calie Admin" }],
  }),
  component: PostEditPage,
});

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function PostEditPage() {
  const navigate = useNavigate();
  const { id } = Route.useParams();
  const post = posts.find((p) => p.id === Number(id));
  
  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  const [content, setContent] = useState(post?.content || "");
  const [thumbnailUrl, setThumbnailUrl] = useState(post?.thumbnailUrl || "");
  const [author, setAuthor] = useState(post?.author || "");
  const [status, setStatus] = useState<PostStatus>(post?.status || "DRAFT");

  useEffect(() => {
    if (!post) {
      toast.error("Không tìm thấy bài viết");
      navigate({ to: "/admin/posts" });
    }
  }, [post, navigate]);

  if (!post) return null;

  const handleSubmit = () => {
    if (!title.trim()) return toast.error("Vui lòng nhập tiêu đề bài viết.");
    if (!content.trim()) return toast.error("Nội dung bài viết không được để trống.");
    if (!thumbnailUrl.trim()) return toast.error("Vui lòng nhập link ảnh đại diện.");

    // Simulate saving to DB
    toast.success("Đã lưu bài viết thành công");
    navigate({ to: "/admin/posts" });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Chỉnh sửa bài viết"
        description="Soạn thảo tin tức, bài viết chuẩn SEO cho Storefront."
        breadcrumbs={[
          { label: "Bài viết", to: "/admin/posts" },
          { label: "Chỉnh sửa", active: true },
        ]}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/admin/posts">Huỷ</Link>
            </Button>
            <Button onClick={handleSubmit}>
              <Check className="size-4" /> Lưu thay đổi
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Cột trái: Nội dung chính */}
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Nội dung bài viết">
            <div className="space-y-4">
              <Field label="Tiêu đề bài viết" required htmlFor="p-title">
                <Input
                  id="p-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!post) setSlug(slugify(e.target.value));
                  }}
                  placeholder="VD: 5 cách phối đồ mùa hè"
                  className="text-lg font-medium"
                />
              </Field>

              <Field label="Đường dẫn (Slug)" required htmlFor="p-slug" hint="Tự động tạo từ tiêu đề hoặc nhập tay.">
                <Input
                  id="p-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="font-mono text-sm"
                />
              </Field>
              
              <Field label="Mô tả ngắn" htmlFor="p-excerpt" hint="Hiển thị ở trang danh sách bài viết">
                <Textarea
                  id="p-excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Tóm tắt nội dung bài viết..."
                  rows={2}
                />
              </Field>

              <Field label="Nội dung" required htmlFor="p-content">
                <Textarea
                  id="p-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Bắt đầu soạn thảo nội dung..."
                  rows={15}
                  className="font-mono text-sm leading-relaxed"
                />
                <p className="text-xs text-muted-foreground mt-2">Hỗ trợ định dạng HTML cơ bản. Có thể nâng cấp lên Rich Text Editor sau.</p>
              </Field>
            </div>
          </Panel>
        </div>

        {/* Cột phải: Cấu hình */}
        <div className="space-y-6">
          <Panel title="Cấu hình">
            <div className="space-y-4">
              <Field label="Trạng thái" required>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as PostStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PUBLISHED">Đã xuất bản (Công khai)</SelectItem>
                    <SelectItem value="DRAFT">Bản nháp (Ẩn)</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Tác giả" htmlFor="p-author">
                <Input
                  id="p-author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="VD: Nguyễn Văn A"
                />
              </Field>

              <Field label="Ảnh đại diện (URL)" required htmlFor="p-thumb">
                <Input
                  id="p-thumb"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://..."
                />
              </Field>

              {thumbnailUrl && (
                <div className="mt-2 overflow-hidden rounded border bg-muted">
                  <img src={thumbnailUrl} alt="Preview" className="h-40 w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
