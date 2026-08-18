import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Thumb,
  paginate,
} from "@/components/admin/ui-kit";
import { Field, FormGrid } from "@/components/admin/form-kit";
import { UserStatusBadge } from "@/components/admin/badges";
import { formatDate, formatDateTime } from "@/lib/format";
import {
  roles,
  users as seedUsers,
  userStatusLabel,
  type User,
  type UserStatus,
} from "@/lib/mock-data";

export const Route = createFileRoute("/admin/users/")({
  head: () => ({
    meta: [
      { title: "Quản lý người dùng — Wolf Calie Admin" },
      {
        name: "description",
        content: "Danh sách tài khoản, vai trò, trạng thái và thao tác quản lý người dùng.",
      },
      { property: "og:title", content: "Quản lý người dùng — Wolf Calie Admin" },
      {
        property: "og:description",
        content: "Danh sách tài khoản, vai trò, trạng thái và thao tác quản lý người dùng.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: UsersPage,
});

type FormState = {
  name: string;
  email: string;
  phone: string;
  gender: User["gender"];
  birthday: string;
  status: UserStatus;
  roleIds: number[];
  emailVerified: boolean;
  phoneVerified: boolean;
};

const emptyForm: FormState = {
  name: "",
  email: "",
  phone: "",
  gender: "MALE",
  birthday: "",
  status: "ACTIVE",
  roleIds: [3],
  emailVerified: false,
  phoneVerified: false,
};

const genderLabel: Record<User["gender"], string> = {
  MALE: "Nam",
  FEMALE: "Nữ",
  OTHER: "Khác",
};

const roleName = (id: number) => roles.find((r) => r.id === id)?.name ?? `#${id}`;

function UsersPage() {
  const [rows, setRows] = useState<User[]>(seedUsers);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const [viewing, setViewing] = useState<User | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((u) => {
        if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
        if (roleFilter !== "ALL" && !u.roleIds.includes(Number(roleFilter))) return false;
        if (!t) return true;
        return (
          u.name.toLowerCase().includes(t) ||
          u.email.toLowerCase().includes(t) ||
          u.phone.includes(t)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [rows, q, roleFilter, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (u: User) => {
    setEditing(u);
    setForm({
      name: u.name,
      email: u.email,
      phone: u.phone,
      gender: u.gender,
      birthday: u.birthday ?? "",
      status: u.status,
      roleIds: u.roleIds,
      emailVerified: u.emailVerified,
      phoneVerified: u.phoneVerified,
    });
    setError(null);
    setOpen(true);
  };

  const toggleRole = (id: number) =>
    setForm((f) => ({
      ...f,
      roleIds: f.roleIds.includes(id) ? f.roleIds.filter((r) => r !== id) : [...f.roleIds, id],
    }));

  const submit = () => {
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (!name) {
      setError("Vui lòng nhập họ tên.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Email không hợp lệ.");
      return;
    }
    if (rows.some((u) => u.email.toLowerCase() === email && u.id !== editing?.id)) {
      setError("Email đã tồn tại trong hệ thống.");
      return;
    }
    if (form.roleIds.length === 0) {
      setError("Chọn ít nhất một vai trò.");
      return;
    }

    const base = {
      name,
      email,
      phone: form.phone.trim(),
      gender: form.gender,
      birthday: form.birthday || null,
      status: form.status,
      roleIds: form.roleIds,
      emailVerified: form.emailVerified,
      phoneVerified: form.phoneVerified,
    };

    if (editing) {
      setRows((prev) => prev.map((u) => (u.id === editing.id ? { ...u, ...base } : u)));
      toast.success("Đã cập nhật người dùng");
    } else {
      const id = Math.max(0, ...rows.map((u) => u.id)) + 1;
      setRows((prev) => [
        ...prev,
        {
          id,
          ...base,
          avatar: null,
          lastLogin: null,
          createdAt: new Date().toISOString().slice(0, 10),
        },
      ]);
      toast.success("Đã thêm người dùng mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((u) => u.id !== deleting.id));
    toast.success(`Đã xoá người dùng "${deleting.name}"`);
    setDeleting(null);
  };

  const changeStatus = (u: User, status: UserStatus) => {
    setRows((prev) => prev.map((r) => (r.id === u.id ? { ...r, status } : r)));
    toast.success(`Đã đổi trạng thái "${u.name}" → ${userStatusLabel[status]}`);
  };

  return (
    <>
      <PageHeader
        title="Quản lý người dùng"
        description="Tài khoản khách hàng và nhân sự, vai trò và trạng thái hoạt động."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm người dùng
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
              placeholder="Tìm theo tên, email hoặc SĐT..."
              className="pl-8"
              aria-label="Tìm người dùng"
            />
          </div>
          <Select
            value={roleFilter}
            onValueChange={(v) => {
              setRoleFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44" aria-label="Lọc theo vai trò">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi vai trò</SelectItem>
              {roles.map((r) => (
                <SelectItem key={r.id} value={String(r.id)}>
                  {r.name}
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
            <SelectTrigger className="w-40" aria-label="Lọc trạng thái">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi trạng thái</SelectItem>
              {(Object.keys(userStatusLabel) as UserStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {userStatusLabel[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy người dùng phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Ảnh</TableHead>
                <TableHead>Người dùng</TableHead>
                <TableHead>Liên hệ</TableHead>
                <TableHead className="w-44">Vai trò</TableHead>
                <TableHead className="w-40">Trạng thái</TableHead>
                <TableHead className="w-40">Đăng nhập cuối</TableHead>
                <TableHead className="w-28">Ngày tạo</TableHead>
                <TableHead className="w-32 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <Thumb src={u.avatar} alt={u.name} />
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{u.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {genderLabel[u.gender]}
                      {u.birthday ? ` · ${formatDate(u.birthday)}` : ""}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {u.email}
                      {u.emailVerified ? (
                        <span className="ml-1 text-xs text-success">✓</span>
                      ) : null}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {u.phone || "—"}
                      {u.phoneVerified ? <span className="ml-1 text-success">✓</span> : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {u.roleIds.map((id) => (
                        <span
                          key={id}
                          className="rounded-md border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          {roleName(id)}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select value={u.status} onValueChange={(v) => changeStatus(u, v as UserStatus)}>
                      <SelectTrigger
                        className="h-8 w-full border-none bg-transparent p-0 shadow-none focus:ring-0"
                        aria-label={`Trạng thái của ${u.name}`}
                      >
                        <UserStatusBadge status={u.status} />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(userStatusLabel) as UserStatus[]).map((s) => (
                          <SelectItem key={s} value={s}>
                            {userStatusLabel[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {u.lastLogin ? formatDateTime(u.lastLogin) : "Chưa đăng nhập"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(u.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => setViewing(u)}>
                        <Eye className="size-4" />
                        <span className="sr-only">Xem {u.name}</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(u)}>
                        <Pencil className="size-4" />
                        <span className="sr-only">Sửa {u.name}</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(u)}>
                        <Trash2 className="size-4 text-destructive" />
                        <span className="sr-only">Xoá {u.name}</span>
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
          unit="người dùng"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa người dùng" : "Thêm người dùng"}</DialogTitle>
            <DialogDescription>
              Thông tin tài khoản, vai trò và trạng thái truy cập hệ thống.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <FormGrid>
              <Field label="Họ tên" required htmlFor="u-name">
                <Input
                  id="u-name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Nguyễn Văn A"
                />
              </Field>
              <Field label="Email" required htmlFor="u-email">
                <Input
                  id="u-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="user@example.com"
                />
              </Field>
              <Field label="Số điện thoại" htmlFor="u-phone">
                <Input
                  id="u-phone"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="09xxxxxxxx"
                />
              </Field>
              <Field label="Ngày sinh" htmlFor="u-bd">
                <Input
                  id="u-bd"
                  type="date"
                  value={form.birthday}
                  onChange={(e) => setForm((f) => ({ ...f, birthday: e.target.value }))}
                />
              </Field>
              <Field label="Giới tính">
                <Select
                  value={form.gender}
                  onValueChange={(v) => setForm((f) => ({ ...f, gender: v as User["gender"] }))}
                >
                  <SelectTrigger aria-label="Giới tính">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(genderLabel) as User["gender"][]).map((g) => (
                      <SelectItem key={g} value={g}>
                        {genderLabel[g]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Trạng thái">
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm((f) => ({ ...f, status: v as UserStatus }))}
                >
                  <SelectTrigger aria-label="Trạng thái tài khoản">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(userStatusLabel) as UserStatus[]).map((s) => (
                      <SelectItem key={s} value={s}>
                        {userStatusLabel[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </FormGrid>

            <Field label="Vai trò" required>
              <div className="flex flex-col gap-2 rounded-md border border-border p-3">
                {roles.map((r) => (
                  <label key={r.id} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={form.roleIds.includes(r.id)}
                      onCheckedChange={() => toggleRole(r.id)}
                    />
                    <span className="font-medium">{r.name}</span>
                    <span className="text-xs text-muted-foreground">{r.description}</span>
                  </label>
                ))}
              </div>
            </Field>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={form.emailVerified}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, emailVerified: v === true }))}
                />
                Email đã xác thực
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={form.phoneVerified}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, phoneVerified: v === true }))}
                />
                SĐT đã xác thực
              </label>
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Huỷ
            </Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Tạo người dùng"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={viewing !== null} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Chi tiết người dùng</DialogTitle>
            <DialogDescription>Thông tin tài khoản {viewing?.email}</DialogDescription>
          </DialogHeader>
          {viewing ? (
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Họ tên" value={viewing.name} />
              <Info label="Giới tính" value={genderLabel[viewing.gender]} />
              <Info label="Email" value={viewing.email} />
              <Info label="SĐT" value={viewing.phone || "—"} />
              <Info label="Ngày sinh" value={viewing.birthday ? formatDate(viewing.birthday) : "—"} />
              <Info label="Trạng thái" value={userStatusLabel[viewing.status]} />
              <Info label="Vai trò" value={viewing.roleIds.map(roleName).join(", ")} />
              <Info
                label="Đăng nhập cuối"
                value={viewing.lastLogin ? formatDateTime(viewing.lastLogin) : "Chưa đăng nhập"}
              />
              <Info label="Ngày tạo" value={formatDate(viewing.createdAt)} />
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá người dùng?</AlertDialogTitle>
            <AlertDialogDescription>
              Tài khoản "{deleting?.name}" sẽ bị xoá khỏi hệ thống. Hành động này không thể hoàn tác.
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

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
