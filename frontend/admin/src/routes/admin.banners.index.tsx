import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  paginate,
} from "@/components/admin/ui-kit";
import { Field, FormGrid } from "@/components/admin/form-kit";
import { ActiveBadge } from "@/components/admin/badges";
import { formatDate } from "@/lib/format";
import { banners as seedBanners, type Banner, type BannerPosition } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/banners/")({
  head: () => ({
    meta: [
      { title: "Quản lý Banners — Wolf Calie Admin" },
      { name: "description", content: "Quản lý các hình ảnh quảng cáo trên Storefront." },
    ],
  }),
  component: BannersPage,
});

type FormState = {
  title: string;
  imageUrl: string;
  position: BannerPosition;
  linkUrl: string;
  sortOrder: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  title: "",
  imageUrl: "",
  position: "HERO",
  linkUrl: "",
  sortOrder: "1",
  isActive: true,
};

function BannersPage() {
  const [rows, setRows] = useState<Banner[]>(seedBanners);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Banner | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((b) => {
        if (statusFilter !== "ALL" && b.isActive !== (statusFilter === "ACTIVE")) return false;
        if (!t) return true;
        return b.title.toLowerCase().includes(t);
      })
      .sort((a, b) => {
        if (a.position !== b.position) return a.position.localeCompare(b.position);
        return a.sortOrder - b.sortOrder;
      });
  }, [rows, q, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditing(b);
    setForm({
      title: b.title,
      imageUrl: b.imageUrl,
      position: b.position,
      linkUrl: b.linkUrl,
      sortOrder: String(b.sortOrder),
      isActive: b.isActive,
    });
    setError(null);
    setOpen(true);
  };

  const submit = () => {
    const title = form.title.trim();
    const imageUrl = form.imageUrl.trim();
    const sortOrder = parseInt(form.sortOrder, 10);

    if (!title) return setError("Vui lòng nhập tên Banner.");
    if (!imageUrl) return setError("Vui lòng nhập đường dẫn hình ảnh (URL).");
    if (isNaN(sortOrder)) return setError("Thứ tự phải là số nguyên.");

    if (editing) {
      setRows((prev) =>
        prev.map((b) =>
          b.id === editing.id
            ? { ...b, title, imageUrl, position: form.position, linkUrl: form.linkUrl, sortOrder, isActive: form.isActive }
            : b,
        ),
      );
      toast.success("Đã cập nhật banner");
    } else {
      const id = Math.max(0, ...rows.map((b) => b.id)) + 1;
      setRows((prev) => [
        ...prev,
        { id, title, imageUrl, position: form.position, linkUrl: form.linkUrl, sortOrder, isActive: form.isActive, createdAt: new Date().toISOString() },
      ]);
      toast.success("Đã thêm banner mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((b) => b.id !== deleting.id));
    toast.success(`Đã xoá banner "${deleting.title}"`);
    setDeleting(null);
  };

  const getPositionLabel = (pos: BannerPosition) => {
    switch (pos) {
      case "HERO": return "Đầu trang (Hero)";
      case "POPUP": return "Popup quảng cáo";
      case "MID_PAGE": return "Giữa trang";
      default: return pos;
    }
  };

  return (
    <>
      <PageHeader
        title="Quản lý Banners"
        description="Quản lý các hình ảnh trình chiếu và quảng cáo trên giao diện mua sắm."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm Banner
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
              placeholder="Tìm theo tên banner..."
              className="pl-8"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi trạng thái</SelectItem>
              <SelectItem value="ACTIVE">Đang hiển thị</SelectItem>
              <SelectItem value="INACTIVE">Đang ẩn</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy banner phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hình ảnh</TableHead>
                <TableHead>Tên & Link</TableHead>
                <TableHead>Vị trí</TableHead>
                <TableHead className="w-24 text-center">Thứ tự</TableHead>
                <TableHead className="w-32">Trạng thái</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <div className="h-16 w-32 overflow-hidden rounded border bg-muted">
                      <img src={b.imageUrl} alt={b.title} className="h-full w-full object-cover" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{b.title}</div>
                    {b.linkUrl ? (
                      <a href={b.linkUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline">
                        {b.linkUrl}
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">Không có link</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                      {getPositionLabel(b.position)}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">{b.sortOrder}</TableCell>
                  <TableCell>
                    <ActiveBadge active={b.isActive} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(b)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(b)}>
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
          unit="banner"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa banner" : "Thêm banner mới"}</DialogTitle>
            <DialogDescription>
              Tải lên hình ảnh và cấu hình hiển thị banner.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Field label="Tên Banner" required htmlFor="b-title">
              <Input
                id="b-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="VD: Khuyến mãi mùa hè"
              />
            </Field>

            <Field label="Đường dẫn hình ảnh (URL)" required htmlFor="b-img">
              <Input
                id="b-img"
                value={form.imageUrl}
                onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                placeholder="https://..."
              />
            </Field>
            
            {form.imageUrl && (
              <div className="mt-2 overflow-hidden rounded border bg-muted">
                <img src={form.imageUrl} alt="Preview" className="h-32 w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
              </div>
            )}

            <Field label="Link chuyển hướng" htmlFor="b-link">
              <Input
                id="b-link"
                value={form.linkUrl}
                onChange={(e) => setForm((f) => ({ ...f, linkUrl: e.target.value }))}
                placeholder="/collections/sale"
              />
            </Field>

            <FormGrid>
              <Field label="Vị trí hiển thị" required>
                <Select
                  value={form.position}
                  onValueChange={(v) => setForm((f) => ({ ...f, position: v as BannerPosition }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HERO">Đầu trang (Hero)</SelectItem>
                    <SelectItem value="MID_PAGE">Giữa trang</SelectItem>
                    <SelectItem value="POPUP">Popup quảng cáo</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Thứ tự" htmlFor="b-sort">
                <Input
                  id="b-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                />
              </Field>
            </FormGrid>

            <Field label="Trạng thái">
              <div className="flex h-9 items-center gap-2">
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                />
                <span className="text-sm text-muted-foreground">
                  {form.isActive ? "Hiển thị" : "Ẩn"}
                </span>
              </div>
            </Field>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Lưu Banner"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá banner?</AlertDialogTitle>
            <AlertDialogDescription>
              Banner "{deleting?.title}" sẽ bị xoá khỏi Storefront.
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
