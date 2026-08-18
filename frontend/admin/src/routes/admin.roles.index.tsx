import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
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
import { ActiveBadge, HttpMethodBadge } from "@/components/admin/badges";
import { formatDate } from "@/lib/format";
import { permissions, roles as seedRoles, users, type Role } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/roles/")({
  head: () => ({
    meta: [
      { title: "Quản lý vai trò — Wolf Calie Admin" },
      {
        name: "description",
        content: "Tạo và phân quyền cho các vai trò người dùng trong hệ thống quản trị.",
      },
      { property: "og:title", content: "Quản lý vai trò — Wolf Calie Admin" },
      {
        property: "og:description",
        content: "Tạo và phân quyền cho các vai trò người dùng trong hệ thống quản trị.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RolesPage,
});

type FormState = {
  name: string;
  description: string;
  isActive: boolean;
  permissionIds: number[];
};

const emptyForm: FormState = { name: "", description: "", isActive: true, permissionIds: [] };

function RolesPage() {
  const [rows, setRows] = useState<Role[]>(seedRoles);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Role | null>(null);

  const modules = useMemo(() => {
    const map = new Map<string, typeof permissions>();
    permissions.forEach((p) => {
      map.set(p.module, [...(map.get(p.module) ?? []), p]);
    });
    return Array.from(map.entries());
  }, []);

  const userCount = (roleId: number) => users.filter((u) => u.roleIds.includes(roleId)).length;

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "ALL" && r.isActive !== (statusFilter === "ACTIVE")) return false;
      if (!t) return true;
      return r.name.toLowerCase().includes(t) || r.description.toLowerCase().includes(t);
    });
  }, [rows, q, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (r: Role) => {
    setEditing(r);
    setForm({
      name: r.name,
      description: r.description,
      isActive: r.isActive,
      permissionIds: r.permissionIds,
    });
    setError(null);
    setOpen(true);
  };

  const togglePermission = (id: number) =>
    setForm((f) => ({
      ...f,
      permissionIds: f.permissionIds.includes(id)
        ? f.permissionIds.filter((p) => p !== id)
        : [...f.permissionIds, id],
    }));

  const toggleModule = (mod: string, checked: boolean) => {
    const ids = permissions.filter((p) => p.module === mod).map((p) => p.id);
    setForm((f) => ({
      ...f,
      permissionIds: checked
        ? Array.from(new Set([...f.permissionIds, ...ids]))
        : f.permissionIds.filter((p) => !ids.includes(p)),
    }));
  };

  const submit = () => {
    const name = form.name.trim().toUpperCase().replace(/\s+/g, "_");
    if (!name) {
      setError("Vui lòng nhập tên vai trò.");
      return;
    }
    if (rows.some((r) => r.name === name && r.id !== editing?.id)) {
      setError("Tên vai trò đã tồn tại.");
      return;
    }
    if (editing) {
      setRows((prev) =>
        prev.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                name,
                description: form.description,
                isActive: form.isActive,
                permissionIds: form.permissionIds,
              }
            : r,
        ),
      );
      toast.success("Đã cập nhật vai trò");
    } else {
      const id = Math.max(0, ...rows.map((r) => r.id)) + 1;
      setRows((prev) => [
        ...prev,
        {
          id,
          name,
          description: form.description,
          isActive: form.isActive,
          permissionIds: form.permissionIds,
          createdAt: new Date().toISOString().slice(0, 10),
        },
      ]);
      toast.success("Đã thêm vai trò mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((r) => r.id !== deleting.id));
    toast.success(`Đã xoá vai trò "${deleting.name}"`);
    setDeleting(null);
  };

  return (
    <>
      <PageHeader
        title="Quản lý vai trò"
        description="Nhóm quyền gán cho người dùng trong hệ thống quản trị."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm vai trò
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
              placeholder="Tìm theo tên vai trò..."
              className="pl-8"
              aria-label="Tìm vai trò"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-40" aria-label="Lọc trạng thái">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi trạng thái</SelectItem>
              <SelectItem value="ACTIVE">Đang bật</SelectItem>
              <SelectItem value="INACTIVE">Đang tắt</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy vai trò phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vai trò</TableHead>
                <TableHead>Mô tả</TableHead>
                <TableHead className="w-28 text-center">Số quyền</TableHead>
                <TableHead className="w-32 text-center">Người dùng</TableHead>
                <TableHead className="w-28">Trạng thái</TableHead>
                <TableHead className="w-28">Ngày tạo</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <div className="flex items-center gap-2 font-medium">
                      <ShieldCheck className="size-4 text-muted-foreground" />
                      {r.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.description}</TableCell>
                  <TableCell className="text-center">{r.permissionIds.length}</TableCell>
                  <TableCell className="text-center">{userCount(r.id)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={r.isActive}
                        onCheckedChange={() =>
                          setRows((prev) =>
                            prev.map((x) => (x.id === r.id ? { ...x, isActive: !x.isActive } : x)),
                          )
                        }
                        aria-label={`Bật/tắt ${r.name}`}
                      />
                      <ActiveBadge active={r.isActive} />
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(r.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(r)}>
                        <Pencil className="size-4" />
                        <span className="sr-only">Sửa {r.name}</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(r)}>
                        <Trash2 className="size-4 text-destructive" />
                        <span className="sr-only">Xoá {r.name}</span>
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
          unit="vai trò"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa vai trò" : "Thêm vai trò"}</DialogTitle>
            <DialogDescription>
              Đặt tên vai trò và tích chọn các quyền API tương ứng.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <FormGrid>
              <Field label="Tên vai trò" required htmlFor="role-name" hint="Ví dụ: ROLE_STAFF">
                <Input
                  id="role-name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="ROLE_STAFF"
                />
              </Field>
              <Field label="Trạng thái">
                <div className="flex h-9 items-center gap-2">
                  <Switch
                    checked={form.isActive}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
                    aria-label="Trạng thái vai trò"
                  />
                  <span className="text-sm text-muted-foreground">
                    {form.isActive ? "Đang bật" : "Đang tắt"}
                  </span>
                </div>
              </Field>
            </FormGrid>

            <Field label="Mô tả" htmlFor="role-desc">
              <Textarea
                id="role-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Vai trò này dùng để..."
              />
            </Field>

            <Field label={`Quyền hạn (${form.permissionIds.length}/${permissions.length})`}>
              <div className="space-y-3 rounded-md border border-border p-3">
                {modules.map(([mod, list]) => {
                  const all = list.every((p) => form.permissionIds.includes(p.id));
                  return (
                    <div key={mod}>
                      <label className="flex items-center gap-2 text-sm font-semibold">
                        <Checkbox
                          checked={all}
                          onCheckedChange={(v) => toggleModule(mod, v === true)}
                        />
                        {mod}
                      </label>
                      <div className="mt-1 grid gap-1 pl-6 sm:grid-cols-2">
                        {list.map((p) => (
                          <label key={p.id} className="flex items-center gap-2 text-sm">
                            <Checkbox
                              checked={form.permissionIds.includes(p.id)}
                              onCheckedChange={() => togglePermission(p.id)}
                            />
                            <HttpMethodBadge method={p.method} />
                            <span className="truncate">{p.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Field>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Huỷ
            </Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Tạo vai trò"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá vai trò?</AlertDialogTitle>
            <AlertDialogDescription>
              Vai trò "{deleting?.name}" sẽ bị xoá. Người dùng đang gán vai trò này cần được cập
              nhật lại.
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
