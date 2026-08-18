import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { History, Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import { StockBadge, TxTypeBadge } from "@/components/admin/badges";
import { formatDateTime, formatVnd } from "@/lib/format";
import {
  inventoryRows as seedRows,
  inventoryTransactions as seedTx,
  txTypeLabel,
  type InventoryRow,
  type InventoryTx,
  type TxType,
} from "@/lib/mock-data";

export const Route = createFileRoute("/admin/inventory/")({
  head: () => ({
    meta: [
      { title: "Quản lý kho hàng — Wolf Calie Admin" },
      {
        name: "description",
        content:
          "Theo dõi tồn kho theo SKU, điều chỉnh số lượng, thêm/sửa/xoá dòng kho và xem lịch sử giao dịch kho.",
      },
      { property: "og:title", content: "Quản lý kho hàng — Wolf Calie Admin" },
      {
        property: "og:description",
        content: "Tồn kho theo SKU, điều chỉnh số lượng và lịch sử giao dịch kho.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InventoryPage,
});

type FormState = {
  sku: string;
  productName: string;
  colorName: string;
  sizeName: string;
  stock: string;
  price: string;
  salePrice: string;
};

const emptyForm: FormState = {
  sku: "",
  productName: "",
  colorName: "",
  sizeName: "",
  stock: "0",
  price: "0",
  salePrice: "",
};

const stockLevels = [
  { value: "ALL", label: "Tất cả tồn kho" },
  { value: "OUT", label: "Hết hàng" },
  { value: "LOW", label: "Sắp hết (< 10)" },
  { value: "OK", label: "Còn hàng" },
];

function InventoryPage() {
  const [rows, setRows] = useState<InventoryRow[]>(seedRows);
  const [txs, setTxs] = useState<InventoryTx[]>(seedTx);

  const [query, setQuery] = useState("");
  const [product, setProduct] = useState("ALL");
  const [level, setLevel] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [editing, setEditing] = useState<InventoryRow | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleting, setDeleting] = useState<InventoryRow | null>(null);
  const [historyOf, setHistoryOf] = useState<InventoryRow | "ALL" | null>(null);

  const productNames = useMemo(
    () => Array.from(new Set(rows.map((r) => r.productName))).sort(),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (q && !`${r.sku} ${r.productName}`.toLowerCase().includes(q)) return false;
      if (product !== "ALL" && r.productName !== product) return false;
      if (level === "OUT" && r.stock !== 0) return false;
      if (level === "LOW" && !(r.stock > 0 && r.stock < 10)) return false;
      if (level === "OK" && r.stock < 10) return false;
      return true;
    });
  }, [rows, query, product, level]);

  const pageRows = paginate(filtered, page, pageSize);

  const totalStock = filtered.reduce((s, r) => s + r.stock, 0);
  const totalValue = filtered.reduce((s, r) => s + r.stock * (r.salePrice ?? r.price), 0);

  const historyRows = useMemo(() => {
    if (!historyOf) return [];
    if (historyOf === "ALL") return txs;
    return txs.filter((t) => t.sku === historyOf.sku);
  }, [txs, historyOf]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(row: InventoryRow) {
    setEditing(row);
    setForm({
      sku: row.sku,
      productName: row.productName,
      colorName: row.colorName === "—" ? "" : row.colorName,
      sizeName: row.sizeName === "—" ? "" : row.sizeName,
      stock: String(row.stock),
      price: String(row.price),
      salePrice: row.salePrice === null ? "" : String(row.salePrice),
    });
    setOpen(true);
  }

  function logTx(row: InventoryRow, type: TxType, quantity: number) {
    if (quantity === 0) return;
    setTxs((prev) => [
      {
        id: Math.max(0, ...prev.map((t) => t.id)) + 1,
        createdAt: new Date().toISOString(),
        sku: row.sku,
        productName: row.productName,
        type,
        quantity,
        referenceType: null,
        referenceId: null,
        createdBy: "Quản trị viên",
      },
      ...prev,
    ]);
  }

  function submit() {
    if (!form.sku.trim() || !form.productName.trim()) {
      toast.error("Vui lòng nhập SKU và tên sản phẩm");
      return;
    }
    const stock = Number(form.stock) || 0;
    const next: InventoryRow = {
      variantId: editing?.variantId ?? Math.max(0, ...rows.map((r) => r.variantId)) + 1,
      sku: form.sku.trim(),
      productName: form.productName.trim(),
      colorName: form.colorName.trim() || "—",
      hexCode: editing?.hexCode ?? null,
      sizeName: form.sizeName.trim() || "—",
      stock,
      price: Number(form.price) || 0,
      salePrice: form.salePrice.trim() === "" ? null : Number(form.salePrice),
    };

    if (editing) {
      const delta = stock - editing.stock;
      setRows((prev) => prev.map((r) => (r.variantId === editing.variantId ? next : r)));
      logTx(next, "ADJUSTMENT", delta);
      toast.success("Đã cập nhật dòng kho");
    } else {
      if (rows.some((r) => r.sku.toLowerCase() === next.sku.toLowerCase())) {
        toast.error("SKU đã tồn tại");
        return;
      }
      setRows((prev) => [next, ...prev]);
      logTx(next, "IMPORT", stock);
      toast.success("Đã thêm dòng kho");
    }
    setOpen(false);
  }

  function confirmDelete() {
    if (!deleting) return;
    setRows((prev) => prev.filter((r) => r.variantId !== deleting.variantId));
    toast.success(`Đã xoá SKU ${deleting.sku}`);
    setDeleting(null);
  }

  return (
    <>
      <PageHeader
        title="Quản lý kho hàng"
        description="Theo dõi tồn kho theo SKU, điều chỉnh số lượng và tra cứu lịch sử giao dịch kho."
        actions={
          <>
            <Button variant="outline" onClick={() => setHistoryOf("ALL")}>
              <History className="size-4" />
              Lịch sử kho
            </Button>
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              Thêm dòng kho
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Panel bodyClassName="p-4">
          <p className="text-xs text-muted-foreground">Số SKU</p>
          <p className="mt-1 text-2xl font-semibold">{filtered.length}</p>
        </Panel>
        <Panel bodyClassName="p-4">
          <p className="text-xs text-muted-foreground">Tổng tồn kho</p>
          <p className="mt-1 text-2xl font-semibold">{totalStock}</p>
        </Panel>
        <Panel bodyClassName="p-4">
          <p className="text-xs text-muted-foreground">Giá trị tồn kho</p>
          <p className="mt-1 text-2xl font-semibold">{formatVnd(totalValue)}</p>
        </Panel>
      </div>

      <Panel bodyClassName="p-0">
        <DataToolbar>
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo SKU hoặc tên sản phẩm..."
              className="h-9 pl-8"
            />
          </div>
          <Select
            value={product}
            onValueChange={(v) => {
              setProduct(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-[220px]">
              <SelectValue placeholder="Sản phẩm" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả sản phẩm</SelectItem>
              {productNames.map((n) => (
                <SelectItem key={n} value={n}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={level}
            onValueChange={(v) => {
              setLevel(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-[180px]">
              <SelectValue placeholder="Tồn kho" />
            </SelectTrigger>
            <SelectContent>
              {stockLevels.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy dòng kho phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Sản phẩm</TableHead>
                <TableHead>Màu / Size</TableHead>
                <TableHead className="text-right">Giá bán</TableHead>
                <TableHead className="text-center">Tồn kho</TableHead>
                <TableHead className="text-right">Giá trị</TableHead>
                <TableHead className="w-[130px] text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((r) => (
                <TableRow key={r.variantId}>
                  <TableCell className="font-mono text-xs">{r.sku}</TableCell>
                  <TableCell className="font-medium">{r.productName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      {r.hexCode ? (
                        <span
                          className="inline-block size-3 rounded-full border border-border"
                          style={{ backgroundColor: r.hexCode }}
                        />
                      ) : null}
                      {r.colorName} · {r.sizeName}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatVnd(r.salePrice ?? r.price)}
                  </TableCell>
                  <TableCell className="text-center">
                    <StockBadge stock={r.stock} />
                  </TableCell>
                  <TableCell className="text-right">
                    {formatVnd(r.stock * (r.salePrice ?? r.price))}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Lịch sử kho"
                        onClick={() => setHistoryOf(r)}
                      >
                        <History className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Sửa"
                        onClick={() => openEdit(r)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Xoá"
                        className="text-destructive"
                        onClick={() => setDeleting(r)}
                      >
                        <Trash2 className="size-4" />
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
          unit="SKU"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[620px]">
          <DialogHeader>
            <DialogTitle>{editing ? "Sửa dòng kho" : "Thêm dòng kho"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Thay đổi tồn kho sẽ được ghi nhận là giao dịch điều chỉnh."
                : "Số lượng khởi tạo sẽ được ghi nhận là giao dịch nhập kho."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <FormGrid>
              <Field label="SKU" required htmlFor="sku">
                <Input
                  id="sku"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="WC-P001-BK-L"
                  className="font-mono"
                />
              </Field>
              <Field label="Tên sản phẩm" required htmlFor="pname">
                <Input
                  id="pname"
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  placeholder="Áo Polo Wolf Signature"
                />
              </Field>
            </FormGrid>
            <FormGrid>
              <Field label="Màu sắc" htmlFor="color">
                <Input
                  id="color"
                  value={form.colorName}
                  onChange={(e) => setForm({ ...form, colorName: e.target.value })}
                  placeholder="Đen"
                />
              </Field>
              <Field label="Kích cỡ" htmlFor="size">
                <Input
                  id="size"
                  value={form.sizeName}
                  onChange={(e) => setForm({ ...form, sizeName: e.target.value })}
                  placeholder="L"
                />
              </Field>
            </FormGrid>
            <FormGrid cols={3}>
              <Field label="Tồn kho" required htmlFor="stock">
                <Input
                  id="stock"
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </Field>
              <Field label="Giá gốc (đ)" htmlFor="price">
                <Input
                  id="price"
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </Field>
              <Field label="Giá khuyến mãi (đ)" htmlFor="sale" hint="Để trống nếu không giảm giá">
                <Input
                  id="sale"
                  type="number"
                  min={0}
                  value={form.salePrice}
                  onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                />
              </Field>
            </FormGrid>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Huỷ
            </Button>
            <Button onClick={submit}>{editing ? "Lưu thay đổi" : "Thêm mới"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={historyOf !== null} onOpenChange={(v) => !v && setHistoryOf(null)}>
        <DialogContent className="sm:max-w-[760px]">
          <DialogHeader>
            <DialogTitle>
              {historyOf && historyOf !== "ALL"
                ? `Lịch sử kho · ${historyOf.sku}`
                : "Lịch sử giao dịch kho"}
            </DialogTitle>
            <DialogDescription>
              Các giao dịch nhập kho, bán hàng, trả hàng và điều chỉnh gần nhất.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[420px] overflow-auto rounded-md border border-border">
            {historyRows.length === 0 ? (
              <EmptyState message="Chưa có giao dịch kho" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Loại</TableHead>
                    <TableHead className="text-center">Số lượng</TableHead>
                    <TableHead>Tham chiếu</TableHead>
                    <TableHead>Người thực hiện</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyRows.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDateTime(t.createdAt)}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{t.sku}</TableCell>
                      <TableCell>
                        <TxTypeBadge type={t.type} />
                        <span className="sr-only">{txTypeLabel[t.type]}</span>
                      </TableCell>
                      <TableCell
                        className={`text-center font-medium ${
                          t.quantity < 0 ? "text-destructive" : "text-success"
                        }`}
                      >
                        {t.quantity > 0 ? `+${t.quantity}` : t.quantity}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {t.referenceType ? `${t.referenceType} #${t.referenceId}` : "—"}
                      </TableCell>
                      <TableCell className="text-sm">{t.createdBy}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setHistoryOf(null)}>
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(v) => !v && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá dòng kho?</AlertDialogTitle>
            <AlertDialogDescription>
              SKU <span className="font-mono">{deleting?.sku}</span> sẽ bị xoá khỏi danh sách kho.
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Xoá
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
