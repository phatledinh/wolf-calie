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
import { colors as seedColors, type Color } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/colors/")({
  head: () => ({
    meta: [
      { title: "Quản lý màu sắc — Wolf Calie Admin" },
      { name: "description", content: "Tạo và quản lý các màu sắc cho biến thể sản phẩm." },
    ],
  }),
  component: ColorsPage,
});

type FormState = {
  name: string;
  hexCode: string;
  sortOrder: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: "",
  hexCode: "#000000",
  sortOrder: "0",
  isActive: true,
};

function ColorsPage() {
  const [rows, setRows] = useState<Color[]>(seedColors);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Color | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Color | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((c) => {
        if (statusFilter !== "ALL" && c.isActive !== (statusFilter === "ACTIVE")) return false;
        if (!t) return true;
        return c.name.toLowerCase().includes(t) || c.hexCode.toLowerCase().includes(t);
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [rows, q, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (c: Color) => {
    setEditing(c);
    setForm({
      name: c.name,
      hexCode: c.hexCode,
      sortOrder: String(c.sortOrder),
      isActive: c.isActive,
    });
    setError(null);
    setOpen(true);
  };

  const submit = () => {
    const name = form.name.trim();
    const hexCode = form.hexCode.trim();
    const sortOrder = parseInt(form.sortOrder, 10);

    if (!name) return setError("Vui lòng nhập tên màu.");
    if (!/^#[0-9A-Fa-f]{6}$/i.test(hexCode)) return setError("Mã HEX không hợp lệ (VD: #FF0000).");
    if (isNaN(sortOrder)) return setError("Thứ tự phải là một số nguyên.");

    if (editing) {
      setRows((prev) =>
        prev.map((c) =>
          c.id === editing.id
            ? { ...c, name, hexCode, sortOrder, isActive: form.isActive }
            : c,
        ),
      );
      toast.success("Đã cập nhật màu sắc");
    } else {
      const id = Math.max(0, ...rows.map((c) => c.id)) + 1;
      setRows((prev) => [
        ...prev,
        { id, name, hexCode, sortOrder, isActive: form.isActive, createdAt: new Date().toISOString() },
      ]);
      toast.success("Đã thêm màu mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((c) => c.id !== deleting.id));
    toast.success(`Đã xoá màu "${deleting.name}"`);
    setDeleting(null);
  };

  return (
    <>
      <PageHeader
        title="Quản lý màu sắc"
        description="Thuộc tính màu sắc của các sản phẩm."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm màu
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
              placeholder="Tìm theo tên hoặc mã hex..."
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
              <SelectItem value="ACTIVE">Đang bật</SelectItem>
              <SelectItem value="INACTIVE">Đã tắt</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy màu phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Màu sắc</TableHead>
                <TableHead>Mã HEX</TableHead>
                <TableHead className="w-24 text-center">Thứ tự</TableHead>
                <TableHead className="w-32">Trạng thái</TableHead>
                <TableHead className="w-32">Ngày tạo</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div
                        className="size-6 rounded border shadow-sm"
                        style={{ backgroundColor: c.hexCode }}
                      />
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm text-muted-foreground">{c.hexCode}</span>
                  </TableCell>
                  <TableCell className="text-center">{c.sortOrder}</TableCell>
                  <TableCell>
                    <ActiveBadge active={c.isActive} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(c.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(c)}>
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
          unit="màu"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa màu sắc" : "Thêm màu mới"}</DialogTitle>
            <DialogDescription>
              Thiết lập tên gọi và mã màu hex cho sản phẩm.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Field label="Tên màu" required htmlFor="color-name">
              <Input
                id="color-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="VD: Xanh Navy"
              />
            </Field>

            <Field label="Mã HEX" required htmlFor="color-hex">
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={form.hexCode}
                  onChange={(e) => setForm((f) => ({ ...f, hexCode: e.target.value.toUpperCase() }))}
                  className="w-14 p-1 h-9"
                />
                <Input
                  id="color-hex"
                  value={form.hexCode}
                  onChange={(e) => setForm((f) => ({ ...f, hexCode: e.target.value.toUpperCase() }))}
                  placeholder="#000000"
                  className="font-mono flex-1"
                />
              </div>
            </Field>

            <FormGrid>
              <Field label="Thứ tự hiển thị" htmlFor="color-sort">
                <Input
                  id="color-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                />
              </Field>

              <Field label="Trạng thái">
                <div className="flex h-9 items-center gap-2">
                  <Switch
                    checked={form.isActive}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                  />
                  <span className="text-sm text-muted-foreground">
                    {form.isActive ? "Đang bật" : "Đang tắt"}
                  </span>
                </div>
              </Field>
            </FormGrid>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Tạo màu"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá màu sắc?</AlertDialogTitle>
            <AlertDialogDescription>
              Màu "{deleting?.name}" sẽ bị xoá khỏi danh sách.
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
