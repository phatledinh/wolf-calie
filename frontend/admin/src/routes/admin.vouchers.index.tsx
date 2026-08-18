import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, Ticket } from "lucide-react";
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
import { ToneBadge } from "@/components/admin/badges";
import { formatDate } from "@/lib/format";
import { vouchers as seedVouchers, type Voucher, type DiscountType } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/vouchers/")({
  head: () => ({
    meta: [
      { title: "Mã giảm giá — Wolf Calie Admin" },
      { name: "description", content: "Tạo và quản lý các mã giảm giá cho khách hàng." },
    ],
  }),
  component: VouchersPage,
});

type FormState = {
  code: string;
  discountType: DiscountType;
  discountValue: string;
  maxDiscountAmount: string;
  minOrderValue: string;
  usageLimit: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  code: "",
  discountType: "PERCENTAGE",
  discountValue: "",
  maxDiscountAmount: "",
  minOrderValue: "",
  usageLimit: "",
  startDate: new Date().toISOString().slice(0, 16),
  endDate: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 16),
  isActive: true,
};

function VouchersPage() {
  const [rows, setRows] = useState<Voucher[]>(seedVouchers);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Voucher | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Voucher | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    const now = new Date().toISOString();
    return rows
      .filter((v) => {
        const isDepleted = v.usedCount >= v.usageLimit;
        const isExpired = v.endDate < now;
        const isUpcoming = v.startDate > now;
        
        let status = "ACTIVE";
        if (!v.isActive) status = "INACTIVE";
        else if (isDepleted) status = "DEPLETED";
        else if (isExpired) status = "EXPIRED";
        else if (isUpcoming) status = "UPCOMING";

        if (statusFilter !== "ALL" && status !== statusFilter) return false;
        if (!t) return true;
        return v.code.toLowerCase().includes(t);
      })
      .sort((a, b) => b.id - a.id);
  }, [rows, q, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  };

  const openEdit = (v: Voucher) => {
    setEditing(v);
    setForm({
      code: v.code,
      discountType: v.discountType,
      discountValue: String(v.discountValue),
      maxDiscountAmount: v.maxDiscountAmount ? String(v.maxDiscountAmount) : "",
      minOrderValue: String(v.minOrderValue),
      usageLimit: String(v.usageLimit),
      startDate: v.startDate.slice(0, 16),
      endDate: v.endDate.slice(0, 16),
      isActive: v.isActive,
    });
    setError(null);
    setOpen(true);
  };

  const submit = () => {
    const code = form.code.trim().toUpperCase();
    if (!code) return setError("Vui lòng nhập mã Voucher.");
    if (rows.some((v) => v.code === code && v.id !== editing?.id)) {
      return setError("Mã Voucher này đã tồn tại.");
    }

    const discountValue = parseInt(form.discountValue, 10);
    const minOrderValue = parseInt(form.minOrderValue, 10);
    const usageLimit = parseInt(form.usageLimit, 10);
    
    if (isNaN(discountValue) || discountValue <= 0) return setError("Giá trị giảm không hợp lệ.");
    if (isNaN(minOrderValue) || minOrderValue < 0) return setError("Đơn tối thiểu không hợp lệ.");
    if (isNaN(usageLimit) || usageLimit <= 0) return setError("Giới hạn sử dụng không hợp lệ.");

    const maxDiscountAmount = form.maxDiscountAmount ? parseInt(form.maxDiscountAmount, 10) : null;
    if (form.discountType === "PERCENTAGE" && form.maxDiscountAmount && (isNaN(maxDiscountAmount!) || maxDiscountAmount! <= 0)) {
      return setError("Mức giảm tối đa không hợp lệ.");
    }

    if (form.startDate >= form.endDate) {
      return setError("Ngày kết thúc phải sau ngày bắt đầu.");
    }

    if (editing) {
      setRows((prev) =>
        prev.map((v) =>
          v.id === editing.id
            ? { ...v, code, discountType: form.discountType, discountValue, maxDiscountAmount, minOrderValue, usageLimit, startDate: new Date(form.startDate).toISOString(), endDate: new Date(form.endDate).toISOString(), isActive: form.isActive }
            : v,
        ),
      );
      toast.success("Đã cập nhật mã giảm giá");
    } else {
      const id = Math.max(0, ...rows.map((v) => v.id)) + 1;
      setRows((prev) => [
        ...prev,
        { id, code, discountType: form.discountType, discountValue, maxDiscountAmount, minOrderValue, usageLimit, usedCount: 0, startDate: new Date(form.startDate).toISOString(), endDate: new Date(form.endDate).toISOString(), isActive: form.isActive, createdAt: new Date().toISOString() },
      ]);
      toast.success("Đã tạo mã giảm giá mới");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((v) => v.id !== deleting.id));
    toast.success(`Đã xoá mã "${deleting.code}"`);
    setDeleting(null);
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);

  return (
    <>
      <PageHeader
        title="Mã giảm giá"
        description="Quản lý các mã khuyến mãi dành cho khách hàng nhập ở bước thanh toán."
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Thêm mã mới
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
              placeholder="Tìm theo mã voucher..."
              className="pl-8 uppercase placeholder:normal-case"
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
              <SelectItem value="ACTIVE">Đang chạy</SelectItem>
              <SelectItem value="UPCOMING">Sắp diễn ra</SelectItem>
              <SelectItem value="DEPLETED">Đã hết lượt</SelectItem>
              <SelectItem value="EXPIRED">Đã hết hạn</SelectItem>
              <SelectItem value="INACTIVE">Vô hiệu hoá</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy mã giảm giá phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã Voucher</TableHead>
                <TableHead>Mức giảm</TableHead>
                <TableHead>Đơn tối thiểu</TableHead>
                <TableHead className="w-32 text-center">Đã dùng</TableHead>
                <TableHead className="w-48">Thời hạn</TableHead>
                <TableHead className="w-32">Trạng thái</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((v) => {
                const now = new Date().toISOString();
                const isDepleted = v.usedCount >= v.usageLimit;
                const isExpired = v.endDate < now;
                const isUpcoming = v.startDate > now;
                
                let StatusBadge = <ToneBadge variant="success">Đang chạy</ToneBadge>;
                if (!v.isActive) StatusBadge = <ToneBadge variant="neutral">Vô hiệu</ToneBadge>;
                else if (isDepleted) StatusBadge = <ToneBadge variant="warning">Hết lượt</ToneBadge>;
                else if (isExpired) StatusBadge = <ToneBadge variant="danger">Hết hạn</ToneBadge>;
                else if (isUpcoming) StatusBadge = <ToneBadge variant="info">Sắp tới</ToneBadge>;

                return (
                  <TableRow key={v.id}>
                    <TableCell>
                      <div className="inline-flex items-center gap-1.5 rounded-md border-2 border-dashed border-primary/50 bg-primary/5 px-2 py-1 font-mono font-bold text-primary">
                        <Ticket className="size-3.5" />
                        {v.code}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold">
                        {v.discountType === "PERCENTAGE" ? `${v.discountValue}%` : formatCurrency(v.discountValue)}
                      </div>
                      {v.discountType === "PERCENTAGE" && v.maxDiscountAmount ? (
                        <div className="text-[11px] text-muted-foreground">Tối đa {formatCurrency(v.maxDiscountAmount)}</div>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium">{formatCurrency(v.minOrderValue)}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="text-sm font-medium">
                        {v.usedCount} <span className="text-muted-foreground">/ {v.usageLimit}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div 
                          className="h-full bg-primary" 
                          style={{ width: `${Math.min(100, (v.usedCount / v.usageLimit) * 100)}%` }}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div>Từ: {formatDate(v.startDate)}</div>
                      <div>Đến: {formatDate(v.endDate)}</div>
                    </TableCell>
                    <TableCell>{StatusBadge}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(v)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleting(v)}>
                          <Trash2 className="size-4 text-destructive" />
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
          unit="mã"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa mã giảm giá" : "Tạo mã giảm giá mới"}</DialogTitle>
            <DialogDescription>
              Thiết lập điều kiện áp dụng và mức giảm cho Voucher.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <FormGrid>
              <Field label="Mã Voucher" required htmlFor="v-code" hint="Khách hàng nhập mã này">
                <Input
                  id="v-code"
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="VD: WELCOME10"
                  className="font-mono uppercase"
                  maxLength={20}
                />
              </Field>

              <Field label="Loại giảm giá" required>
                <Select
                  value={form.discountType}
                  onValueChange={(v) => setForm((f) => ({ ...f, discountType: v as DiscountType }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERCENTAGE">Phần trăm (%)</SelectItem>
                    <SelectItem value="FIXED_AMOUNT">Số tiền cố định (đ)</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </FormGrid>

            <FormGrid>
              <Field label="Giá trị giảm" required htmlFor="v-val">
                <div className="relative">
                  <Input
                    id="v-val"
                    type="number"
                    value={form.discountValue}
                    onChange={(e) => setForm((f) => ({ ...f, discountValue: e.target.value }))}
                    placeholder={form.discountType === "PERCENTAGE" ? "10" : "50000"}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                    {form.discountType === "PERCENTAGE" ? "%" : "đ"}
                  </div>
                </div>
              </Field>

              {form.discountType === "PERCENTAGE" && (
                <Field label="Mức giảm tối đa" htmlFor="v-max">
                  <div className="relative">
                    <Input
                      id="v-max"
                      type="number"
                      value={form.maxDiscountAmount}
                      onChange={(e) => setForm((f) => ({ ...f, maxDiscountAmount: e.target.value }))}
                      placeholder="Không giới hạn"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">đ</div>
                  </div>
                </Field>
              )}
            </FormGrid>

            <FormGrid>
              <Field label="Đơn tối thiểu" required htmlFor="v-min">
                <div className="relative">
                  <Input
                    id="v-min"
                    type="number"
                    value={form.minOrderValue}
                    onChange={(e) => setForm((f) => ({ ...f, minOrderValue: e.target.value }))}
                    placeholder="0"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">đ</div>
                </div>
              </Field>

              <Field label="Số lượt dùng" required htmlFor="v-limit">
                <Input
                  id="v-limit"
                  type="number"
                  value={form.usageLimit}
                  onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))}
                  placeholder="VD: 100"
                />
              </Field>
            </FormGrid>

            <FormGrid>
              <Field label="Thời gian bắt đầu" required htmlFor="v-start">
                <Input
                  id="v-start"
                  type="datetime-local"
                  value={form.startDate}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                />
              </Field>
              <Field label="Thời gian kết thúc" required htmlFor="v-end">
                <Input
                  id="v-end"
                  type="datetime-local"
                  value={form.endDate}
                  onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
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
                  {form.isActive ? "Cho phép sử dụng" : "Vô hiệu hoá"}
                </span>
              </div>
            </Field>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Tạo mã giảm giá"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá mã giảm giá?</AlertDialogTitle>
            <AlertDialogDescription>
              Mã "{deleting?.code}" sẽ bị xoá hoàn toàn khỏi hệ thống. Hành động này không thể hoàn tác.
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
