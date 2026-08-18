import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Thumb,
  paginate,
} from "@/components/admin/ui-kit";
import { Field, FormGrid } from "@/components/admin/form-kit";
import { formatDate } from "@/lib/format";
import { categories as seedCategories, type Category } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/categories/")({
  head: () => ({
    meta: [
      { title: "Quản lý danh mục — Wolf Calie Admin" },
      {
        name: "description",
        content: "Tạo, sửa, xoá và sắp xếp danh mục sản phẩm của cửa hàng.",
      },
      { property: "og:title", content: "Quản lý danh mục — Wolf Calie Admin" },
      {
        property: "og:description",
        content: "Tạo, sửa, xoá và sắp xếp danh mục sản phẩm của cửa hàng.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CategoriesPage,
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
  parentId: string;
  description: string;
  sortOrder: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: "",
  slug: "",
  parentId: "NONE",
  description: "",
  sortOrder: "0",
  isActive: true,
};

function CategoriesPage() {
  const [rows, setRows] = useState<Category[]>(seedCategories);
  const [q, setQ] = useState("");
  const [parentFilter, setParentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const nameById = useMemo(
    () => new Map(rows.map((c) => [c.id, c.name] as const)),
    [rows],
  );

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((c) => {
        if (statusFilter !== "ALL" && c.isActive !== (statusFilter === "ACTIVE")) return false;
        if (parentFilter === "ROOT" && c.parentId !== null) return false;
        if (parentFilter !== "ALL" && parentFilter !== "ROOT" && c.parentId !== Number(parentFilter))
          return false;
        if (!t) return true;
        return c.name.toLowerCase().includes(t) || c.slug.toLowerCase().includes(t);
      })
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }, [rows, q, parentFilter, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({
      name: c.name,
      slug: c.slug,
      parentId: c.parentId === null ? "NONE" : String(c.parentId),
      description: c.description,
      sortOrder: String(c.sortOrder),
      isActive: c.isActive,
    });
    setError(null);
    setOpen(true);
  };

  const submit = () => {
    const name = form.name.trim();
    if (!name) {
      setError("Vui lòng nhập tên danh mục.");
      return;
    }
    const slug = (form.slug.trim() || slugify(name)).toLowerCase();
    if (rows.some((c) => c.slug === slug && c.id !== editing?.id)) {
      setError("Slug đã tồn tại, vui lòng chọn slug khác.");
      return;
    }
    const parentId = form.parentId === "NONE" ? null : Number(form.parentId);
    const sortOrder = Number(form.sortOrder) || 0;

    if (editing) {
      setRows((prev) =>
        prev.map((c) =>
          c.id === editing.id
            ? { ...c, name, slug, parentId, description: form.description, sortOrder, isActive: form.isActive }
            : c,
        ),
      );
      toast.success("Đã cập nhật danh mục");
    } else {
      const id = Math.max(0, ...rows.map((c) => c.id)) + 1;
      setRows((prev) => [
        ...prev,
        {
          id,
          name,
          slug,
          parentId,
          description: form.description,
          imageUrl: null,
          sortOrder,
          isActive: form.isActive,
          createdAt: new Date().toISOString().slice(0, 10),
        },
      ]);
      toast.success("Đã thêm danh mục mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const id = deleting.id;
    setRows((prev) =>
      prev.filter((c) => c.id !== id).map((c) => (c.parentId === id ? { ...c, parentId: null } : c)),
    );
    toast.success(`Đã xoá danh mục "${deleting.name}"`);
    setDeleting(null);
  };

  const toggleActive = (c: Category) => {
    setRows((prev) => prev.map((r) => (r.id === c.id ? { ...r, isActive: !r.isActive } : r)));
  };

  const parentOptions = rows.filter((c) => c.id !== editing?.id && c.parentId === null);

  return (
    <>
      <PageHeader
        title="Quản lý danh mục"
        description="Cấu trúc danh mục sản phẩm, danh mục cha và thứ tự hiển thị."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm danh mục
          </Button>
        }
      />

      <Panel bodyClassName="p-0">
        <DataToolbar>
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo tên hoặc slug..."
              className="pl-8"
              aria-label="Tìm danh mục"
            />
          </div>
          <Select
            value={parentFilter}
            onValueChange={(v) => {
              setParentFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44" aria-label="Lọc theo danh mục cha">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả cấp</SelectItem>
              <SelectItem value="ROOT">Danh mục gốc</SelectItem>
              {rows
                .filter((c) => c.parentId === null)
                .map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    Thuộc: {c.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-36" aria-label="Lọc trạng thái">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi trạng thái</SelectItem>
              <SelectItem value="ACTIVE">Đang hiện</SelectItem>
              <SelectItem value="INACTIVE">Đang ẩn</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy danh mục phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Ảnh</TableHead>
                <TableHead>Tên danh mục</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Danh mục cha</TableHead>
                <TableHead className="w-20 text-center">Thứ tự</TableHead>
                <TableHead className="w-28">Trạng thái</TableHead>
                <TableHead className="w-28">Ngày tạo</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Thumb src={c.imageUrl} alt={c.name} />
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{c.name}</div>
                    {c.description ? (
                      <div className="line-clamp-1 text-xs text-muted-foreground">
                        {c.description}
                      </div>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{c.slug}</TableCell>
                  <TableCell>
                    {c.parentId === null ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <Badge variant="secondary">{nameById.get(c.parentId) ?? "—"}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">{c.sortOrder}</TableCell>
                  <TableCell>
                    <Switch
                      checked={c.isActive}
                      onCheckedChange={() => toggleActive(c)}
                      aria-label={`Bật/tắt hiển thị ${c.name}`}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(c.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                        <Pencil className="size-4" />
                        <span className="sr-only">Sửa {c.name}</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(c)}>
                        <Trash2 className="size-4 text-destructive" />
                        <span className="sr-only">Xoá {c.name}</span>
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
          unit="danh mục"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa danh mục" : "Thêm danh mục"}</DialogTitle>
            <DialogDescription>
              Thông tin danh mục dùng cho điều hướng và lọc sản phẩm.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <FormGrid>
              <Field label="Tên danh mục" required htmlFor="cat-name">
                <Input
                  id="cat-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      name: e.target.value,
                      slug: editing ? f.slug : slugify(e.target.value),
                    }))
                  }
                  placeholder="Ví dụ: Áo khoác"
                />
              </Field>
              <Field label="Slug" htmlFor="cat-slug" hint="Bỏ trống để tự sinh từ tên">
                <Input
                  id="cat-slug"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="ao-khoac"
                />
              </Field>
              <Field label="Danh mục cha">
                <Select
                  value={form.parentId}
                  onValueChange={(v) => setForm((f) => ({ ...f, parentId: v }))}
                >
                  <SelectTrigger aria-label="Danh mục cha">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">Không có (gốc)</SelectItem>
                    {parentOptions.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Thứ tự hiển thị" htmlFor="cat-sort">
                <Input
                  id="cat-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                />
              </Field>
            </FormGrid>

            <Field label="Mô tả" htmlFor="cat-desc">
              <Textarea
                id="cat-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Mô tả ngắn về danh mục"
              />
            </Field>

            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <div>
                <p className="text-sm font-medium">Hiển thị trên cửa hàng</p>
                <p className="text-xs text-muted-foreground">Tắt để ẩn danh mục khỏi menu.</p>
              </div>
              <Switch
                checked={form.isActive}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                aria-label="Trạng thái hiển thị"
              />
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Huỷ
            </Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Tạo danh mục"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá danh mục?</AlertDialogTitle>
            <AlertDialogDescription>
              Danh mục "{deleting?.name}" sẽ bị xoá. Các danh mục con sẽ được chuyển thành danh mục
              gốc.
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
