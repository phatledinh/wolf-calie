import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { HttpMethodBadge } from "@/components/admin/badges";
import { permissions as seedPermissions, type Permission } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/permissions/")({
  head: () => ({
    meta: [
      { title: "Quản lý quyền hạn — Wolf Calie Admin" },
      { name: "description", content: "Định nghĩa các quyền hạn API và tài nguyên hệ thống." },
    ],
  }),
  component: PermissionsPage,
});

type FormState = {
  name: string;
  apiPath: string;
  method: Permission["method"];
  module: string;
};

const emptyForm: FormState = {
  name: "",
  apiPath: "",
  method: "GET",
  module: "",
};

const methods: Permission["method"][] = ["GET", "POST", "PUT", "DELETE"];

function PermissionsPage() {
  const [rows, setRows] = useState<Permission[]>(seedPermissions);
  const [q, setQ] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Permission | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Permission | null>(null);

  const modules = useMemo(
    () => Array.from(new Set(rows.map((p) => p.module))).sort(),
    [rows],
  );

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((p) => {
        if (moduleFilter !== "ALL" && p.module !== moduleFilter) return false;
        if (methodFilter !== "ALL" && p.method !== methodFilter) return false;
        if (!t) return true;
        return (
          p.name.toLowerCase().includes(t) ||
          p.apiPath.toLowerCase().includes(t) ||
          p.module.toLowerCase().includes(t)
        );
      })
      .sort((a, b) => a.module.localeCompare(b.module) || a.name.localeCompare(b.name));
  }, [rows, q, moduleFilter, methodFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (p: Permission) => {
    setEditing(p);
    setForm({
      name: p.name,
      apiPath: p.apiPath,
      method: p.method,
      module: p.module,
    });
    setError(null);
    setOpen(true);
  };

  const submit = () => {
    const name = form.name.trim();
    const apiPath = form.apiPath.trim();
    const moduleName = form.module.trim().toUpperCase().replace(/\s+/g, "_");

    if (!name) return setError("Vui lòng nhập tên quyền.");
    if (!apiPath) return setError("Vui lòng nhập đường dẫn API.");
    if (!moduleName) return setError("Vui lòng nhập tên module.");

    // Check duplicate path + method combination
    if (
      rows.some(
        (p) => p.apiPath === apiPath && p.method === form.method && p.id !== editing?.id,
      )
    ) {
      return setError(`Quyền cho ${form.method} ${apiPath} đã tồn tại.`);
    }

    if (editing) {
      setRows((prev) =>
        prev.map((p) =>
          p.id === editing.id
            ? { ...p, name, apiPath, method: form.method, module: moduleName }
            : p,
        ),
      );
      toast.success("Đã cập nhật quyền hạn");
    } else {
      const id = Math.max(0, ...rows.map((p) => p.id)) + 1;
      setRows((prev) => [
        ...prev,
        { id, name, apiPath, method: form.method, module: moduleName },
      ]);
      toast.success("Đã thêm quyền hạn mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((p) => p.id !== deleting.id));
    toast.success(`Đã xoá quyền "${deleting.name}"`);
    setDeleting(null);
  };

  return (
    <>
      <PageHeader
        title="Quản lý quyền hạn"
        description="Định nghĩa các quyền API, dùng để gán cho các vai trò trong hệ thống."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm quyền hạn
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
              placeholder="Tìm theo tên, đường dẫn, module..."
              className="pl-8"
            />
          </div>
          <Select value={moduleFilter} onValueChange={(v) => { setModuleFilter(v); setPage(1); }}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Lọc Module" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi module</SelectItem>
              {modules.map((m) => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={methodFilter} onValueChange={(v) => { setMethodFilter(v); setPage(1); }}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Lọc Method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi Method</SelectItem>
              {methods.map((m) => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy quyền phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên quyền</TableHead>
                <TableHead>API Path</TableHead>
                <TableHead className="w-32">Module</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <HttpMethodBadge method={p.method} />
                      <span className="font-mono text-sm text-muted-foreground">{p.apiPath}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="rounded-md bg-muted px-2 py-1 text-[11px] font-semibold text-muted-foreground">
                      {p.module}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                        <Pencil className="size-4" />
                        <span className="sr-only">Sửa</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(p)}>
                        <Trash2 className="size-4 text-destructive" />
                        <span className="sr-only">Xoá</span>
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
          unit="quyền hạn"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa quyền hạn" : "Thêm quyền hạn mới"}</DialogTitle>
            <DialogDescription>
              Định nghĩa đường dẫn API và phương thức để giới hạn truy cập.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <FormGrid>
              <Field label="Tên quyền" required htmlFor="perm-name">
                <Input
                  id="perm-name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Ví dụ: Xem danh sách sản phẩm"
                />
              </Field>

              <Field label="Module" required htmlFor="perm-module" hint="Nhóm quyền hạn">
                <Input
                  id="perm-module"
                  value={form.module}
                  onChange={(e) => setForm((f) => ({ ...f, module: e.target.value.toUpperCase() }))}
                  placeholder="Ví dụ: PRODUCT"
                />
              </Field>
            </FormGrid>

            <Field label="API Path" required htmlFor="perm-path">
              <div className="flex gap-2">
                <Select
                  value={form.method}
                  onValueChange={(v) => setForm((f) => ({ ...f, method: v as Permission["method"] }))}
                >
                  <SelectTrigger className="w-[110px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {methods.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  id="perm-path"
                  value={form.apiPath}
                  onChange={(e) => setForm((f) => ({ ...f, apiPath: e.target.value }))}
                  placeholder="/api/v1/..."
                  className="flex-1 font-mono"
                />
              </div>
            </Field>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Tạo quyền hạn"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá quyền hạn?</AlertDialogTitle>
            <AlertDialogDescription>
              Quyền hạn "{deleting?.name}" sẽ bị xoá khỏi hệ thống. Điều này có thể ảnh hưởng đến
              các vai trò đang sử dụng quyền này.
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
