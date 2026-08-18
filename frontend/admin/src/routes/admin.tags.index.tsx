import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DataToolbar,
  EmptyState,
  PageHeader,
  Panel,
  TablePagination,
  paginate,
} from "@/components/admin/ui-kit";
import { Field } from "@/components/admin/form-kit";
import { formatDate } from "@/lib/format";
import { tags as seedTags, type Tag } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/tags/")({
  head: () => ({
    meta: [
      { title: "Quản lý Tag — Wolf Calie Admin" },
      { name: "description", content: "Quản lý các nhãn dán sản phẩm." },
    ],
  }),
  component: TagsPage,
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

type FormState = {
  name: string;
  slug: string;
};

const emptyForm: FormState = {
  name: "",
  slug: "",
};

function TagsPage() {
  const [rows, setRows] = useState<Tag[]>(seedTags);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tag | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Tag | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((tag) => {
        if (!t) return true;
        return tag.name.toLowerCase().includes(t) || tag.slug.toLowerCase().includes(t);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [rows, q]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (tag: Tag) => {
    setEditing(tag);
    setForm({
      name: tag.name,
      slug: tag.slug,
    });
    setError(null);
    setOpen(true);
  };

  const submit = () => {
    const name = form.name.trim();
    if (!name) return setError("Vui lòng nhập tên tag.");
    
    const slug = (form.slug.trim() || slugify(name)).toLowerCase();
    if (rows.some((t) => t.slug === slug && t.id !== editing?.id)) {
      return setError("Slug đã tồn tại, vui lòng chọn slug khác.");
    }

    if (editing) {
      setRows((prev) =>
        prev.map((t) => (t.id === editing.id ? { ...t, name, slug } : t)),
      );
      toast.success("Đã cập nhật tag");
    } else {
      const id = Math.max(0, ...rows.map((t) => t.id)) + 1;
      setRows((prev) => [
        ...prev,
        { id, name, slug, productCount: 0, createdAt: new Date().toISOString() },
      ]);
      toast.success("Đã thêm tag mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((t) => t.id !== deleting.id));
    toast.success(`Đã xoá tag "${deleting.name}"`);
    setDeleting(null);
  };

  return (
    <>
      <PageHeader
        title="Quản lý Tag"
        description="Các nhãn dán cho sản phẩm, dùng để hỗ trợ tìm kiếm hoặc nhóm nhanh."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm tag
          </Button>
        }
      />

      <Panel bodyClassName="p-0">
        <DataToolbar>
          <div className="relative min-w-56 flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo tên hoặc slug..."
              className="pl-8"
            />
          </div>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy tag phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên Tag</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead className="w-32 text-center">Sản phẩm</TableHead>
                <TableHead className="w-40">Ngày tạo</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.name}</TableCell>
                  <TableCell>
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {t.slug}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">{t.productCount}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(t.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(t)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(t)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <TablePagination
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          unit="tag"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa tag" : "Thêm tag mới"}</DialogTitle>
            <DialogDescription>
              Gắn nhãn để phân loại nhanh các nhóm sản phẩm chung.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Field label="Tên tag" required htmlFor="tag-name">
              <Input
                id="tag-name"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
                    slug: editing ? f.slug : slugify(e.target.value),
                  }))
                }
                placeholder="VD: Hàng mới"
              />
            </Field>

            <Field label="Slug" htmlFor="tag-slug" hint="Bỏ trống để tự động tạo từ tên">
              <Input
                id="tag-slug"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="hang-moi"
                className="font-mono"
              />
            </Field>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Tạo tag"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá tag?</AlertDialogTitle>
            <AlertDialogDescription>
              Nhãn "{deleting?.name}" sẽ bị xoá khỏi danh sách. Số lượng sản phẩm được gán có thể không bị ảnh hưởng trực tiếp tới dữ liệu sản phẩm, tuy nhiên nó sẽ biến mất trên giao diện.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Huỷ</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Xoá</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
