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
import { sizes as seedSizes, type Size } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/sizes/")({
  head: () => ({
    meta: [
      { title: "Quản lý kích cỡ — Wolf Calie Admin" },
      { name: "description", content: "Định nghĩa danh sách kích cỡ dùng cho sản phẩm." },
    ],
  }),
  component: SizesPage,
});

type FormState = {
  name: string;
  sortOrder: string;
};

const emptyForm: FormState = {
  name: "",
  sortOrder: "0",
};

function SizesPage() {
  const [rows, setRows] = useState<Size[]>(seedSizes);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Size | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Size | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((s) => !t || s.name.toLowerCase().includes(t))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [rows, q]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (s: Size) => {
    setEditing(s);
    setForm({
      name: s.name,
      sortOrder: String(s.sortOrder),
    });
    setError(null);
    setOpen(true);
  };

  const submit = () => {
    const name = form.name.trim();
    const sortOrder = parseInt(form.sortOrder, 10);

    if (!name) return setError("Vui lòng nhập tên kích cỡ.");
    if (isNaN(sortOrder)) return setError("Thứ tự phải là một số nguyên.");

    if (editing) {
      setRows((prev) =>
        prev.map((s) => (s.id === editing.id ? { ...s, name, sortOrder } : s)),
      );
      toast.success("Đã cập nhật kích cỡ");
    } else {
      const id = Math.max(0, ...rows.map((s) => s.id)) + 1;
      setRows((prev) => [
        ...prev,
        { id, name, sortOrder, createdAt: new Date().toISOString() },
      ]);
      toast.success("Đã thêm kích cỡ mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((s) => s.id !== deleting.id));
    toast.success(`Đã xoá kích cỡ "${deleting.name}"`);
    setDeleting(null);
  };

  return (
    <>
      <PageHeader
        title="Quản lý kích cỡ"
        description="Định dạng kích thước phân loại sản phẩm."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm kích cỡ
          </Button>
        }
      />

      <Panel bodyClassName="p-0">
        <DataToolbar>
          <div className="relative min-w-56 flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo tên..."
              className="pl-8"
            />
          </div>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy kích cỡ phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên kích cỡ</TableHead>
                <TableHead className="w-24 text-center">Thứ tự</TableHead>
                <TableHead className="w-40">Ngày tạo</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell className="text-center">{s.sortOrder}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(s.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(s)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(s)}>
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
          unit="kích cỡ"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa kích cỡ" : "Thêm kích cỡ mới"}</DialogTitle>
            <DialogDescription>
              Thiết lập tên kích cỡ để hiển thị trong mục tuỳ chọn.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Field label="Tên kích cỡ" required htmlFor="size-name">
              <Input
                id="size-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value.toUpperCase() }))}
                placeholder="VD: XL, 32"
              />
            </Field>

            <Field label="Thứ tự hiển thị" htmlFor="size-sort">
              <Input
                id="size-sort"
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              />
            </Field>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Tạo kích cỡ"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá kích cỡ?</AlertDialogTitle>
            <AlertDialogDescription>
              Kích cỡ "{deleting?.name}" sẽ bị xoá khỏi danh sách.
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
