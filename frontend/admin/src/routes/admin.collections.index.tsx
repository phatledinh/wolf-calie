import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { collections as seedCollections, type Collection } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/collections/")({
  head: () => ({
    meta: [
      { title: "Quản lý bộ sưu tập — Wolf Calie Admin" },
      {
        name: "description",
        content: "Tạo, sửa, xoá và lên lịch hiển thị các bộ sưu tập sản phẩm.",
      },
      { property: "og:title", content: "Quản lý bộ sưu tập — Wolf Calie Admin" },
      {
        property: "og:description",
        content: "Tạo, sửa, xoá và lên lịch hiển thị các bộ sưu tập sản phẩm.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CollectionsPage,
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

type Phase = "UPCOMING" | "RUNNING" | "ENDED";

function phaseOf(c: Collection): Phase {
  const today = new Date().toISOString().slice(0, 10);
  if (c.startDate && today < c.startDate) return "UPCOMING";
  if (c.endDate && today > c.endDate) return "ENDED";
  return "RUNNING";
}

const phaseLabel: Record<Phase, string> = {
  UPCOMING: "Sắp diễn ra",
  RUNNING: "Đang diễn ra",
  ENDED: "Đã kết thúc",
};

const phaseClass: Record<Phase, string> = {
  UPCOMING: "bg-info/15 text-info",
  RUNNING: "bg-success/15 text-success",
  ENDED: "bg-muted text-muted-foreground",
};

type FormState = {
  name: string;
  slug: string;
  description: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: "",
  slug: "",
  description: "",
  startDate: "",
  endDate: "",
  isActive: true,
};

function CollectionsPage() {
  const [rows, setRows] = useState<Collection[]>(seedCollections);
  const [q, setQ] = useState("");
  const [phaseFilter, setPhaseFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Collection | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((c) => {
        if (statusFilter !== "ALL" && c.isActive !== (statusFilter === "ACTIVE")) return false;
        if (phaseFilter !== "ALL" && phaseOf(c) !== phaseFilter) return false;
        if (!t) return true;
        return c.name.toLowerCase().includes(t) || c.slug.toLowerCase().includes(t);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [rows, q, phaseFilter, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (c: Collection) => {
    setEditing(c);
    setForm({
      name: c.name,
      slug: c.slug,
      description: c.description,
      startDate: c.startDate ?? "",
      endDate: c.endDate ?? "",
      isActive: c.isActive,
    });
    setError(null);
    setOpen(true);
  };

  const submit = () => {
    const name = form.name.trim();
    if (!name) {
      setError("Vui lòng nhập tên bộ sưu tập.");
      return;
    }
    const slug = (form.slug.trim() || slugify(name)).toLowerCase();
    if (rows.some((c) => c.slug === slug && c.id !== editing?.id)) {
      setError("Slug đã tồn tại, vui lòng chọn slug khác.");
      return;
    }
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError("Ngày kết thúc phải sau ngày bắt đầu.");
      return;
    }

    const startDate = form.startDate || null;
    const endDate = form.endDate || null;

    if (editing) {
      setRows((prev) =>
        prev.map((c) =>
          c.id === editing.id
            ? {
                ...c,
                name,
                slug,
                description: form.description,
                startDate,
                endDate,
                isActive: form.isActive,
              }
            : c,
        ),
      );
      toast.success("Đã cập nhật bộ sưu tập");
    } else {
      const id = Math.max(0, ...rows.map((c) => c.id)) + 1;
      setRows((prev) => [
        ...prev,
        {
          id,
          name,
          slug,
          description: form.description,
          imageUrl: null,
          startDate,
          endDate,
          isActive: form.isActive,
          productIds: [],
          createdAt: new Date().toISOString().slice(0, 10),
        },
      ]);
      toast.success("Đã thêm bộ sưu tập mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((c) => c.id !== deleting.id));
    toast.success(`Đã xoá bộ sưu tập "${deleting.name}"`);
    setDeleting(null);
  };

  const toggleActive = (c: Collection) => {
    setRows((prev) => prev.map((r) => (r.id === c.id ? { ...r, isActive: !r.isActive } : r)));
  };

  return (
    <>
      <PageHeader
        title="Quản lý bộ sưu tập"
        description="Danh sách bộ sưu tập, thời gian áp dụng và trạng thái hiển thị."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm bộ sưu tập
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
              aria-label="Tìm bộ sưu tập"
            />
          </div>
          <Select
            value={phaseFilter}
            onValueChange={(v) => {
              setPhaseFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44" aria-label="Lọc theo thời gian">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi thời gian</SelectItem>
              <SelectItem value="UPCOMING">Sắp diễn ra</SelectItem>
              <SelectItem value="RUNNING">Đang diễn ra</SelectItem>
              <SelectItem value="ENDED">Đã kết thúc</SelectItem>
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
          <EmptyState message="Không tìm thấy bộ sưu tập phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Ảnh</TableHead>
                <TableHead>Tên bộ sưu tập</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead className="w-44">Thời gian</TableHead>
                <TableHead className="w-32">Giai đoạn</TableHead>
                <TableHead className="w-24 text-center">Sản phẩm</TableHead>
                <TableHead className="w-28">Trạng thái</TableHead>
                <TableHead className="w-28">Ngày tạo</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((c) => {
                const phase = phaseOf(c);
                return (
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
                    <TableCell className="text-sm">
                      {c.startDate || c.endDate ? (
                        <>
                          {c.startDate ? formatDate(c.startDate) : "—"} →{" "}
                          {c.endDate ? formatDate(c.endDate) : "—"}
                        </>
                      ) : (
                        <span className="text-muted-foreground">Không giới hạn</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${phaseClass[phase]}`}
                      >
                        {phaseLabel[phase]}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">{c.productIds.length}</TableCell>
                    <TableCell>
                      <Switch
                        checked={c.isActive}
                        onCheckedChange={() => toggleActive(c)}
                        aria-label={`Bật/tắt hiển thị ${c.name}`}
                      />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(c.createdAt)}
                    </TableCell>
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
                );
              })}
            </TableBody>
          </Table>
        )}

        <TablePagination
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          unit="bộ sưu tập"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa bộ sưu tập" : "Thêm bộ sưu tập"}</DialogTitle>
            <DialogDescription>
              Bộ sưu tập dùng để nhóm sản phẩm theo chiến dịch hoặc mùa.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <FormGrid>
              <Field label="Tên bộ sưu tập" required htmlFor="col-name">
                <Input
                  id="col-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      name: e.target.value,
                      slug: editing ? f.slug : slugify(e.target.value),
                    }))
                  }
                  placeholder="Ví dụ: Thu Đông 2026"
                />
              </Field>
              <Field label="Slug" htmlFor="col-slug" hint="Bỏ trống để tự sinh từ tên">
                <Input
                  id="col-slug"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="thu-dong-2026"
                />
              </Field>
              <Field label="Ngày bắt đầu" htmlFor="col-start">
                <Input
                  id="col-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                />
              </Field>
              <Field label="Ngày kết thúc" htmlFor="col-end">
                <Input
                  id="col-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                />
              </Field>
            </FormGrid>

            <Field label="Mô tả" htmlFor="col-desc">
              <Textarea
                id="col-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Mô tả ngắn về bộ sưu tập"
              />
            </Field>

            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <div>
                <p className="text-sm font-medium">Hiển thị bộ sưu tập</p>
                <p className="text-xs text-muted-foreground">
                  Tắt để ẩn khỏi website mà không xoá dữ liệu.
                </p>
              </div>
              <Switch
                checked={form.isActive}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                aria-label="Hiển thị bộ sưu tập"
              />
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Huỷ
            </Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Thêm mới"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá bộ sưu tập?</AlertDialogTitle>
            <AlertDialogDescription>
              Bộ sưu tập "{deleting?.name}" sẽ bị xoá khỏi danh sách. Sản phẩm thuộc bộ sưu tập
              này sẽ không bị xoá.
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
