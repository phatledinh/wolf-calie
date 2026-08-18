import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataToolbar, EmptyState, PageHeader, Panel, TablePagination, Thumb, paginate } from "@/components/admin/ui-kit";
import { StockBadge } from "@/components/admin/badges";
import { formatDate, formatVnd } from "@/lib/format";
import { brandById, brands, categories, categoryById, primaryImage, productStock, products } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/products/")({
  head: () => ({
    meta: [
      { title: "Quản lý sản phẩm — Wolf Calie Admin" },
      { name: "description", content: "Danh sách sản phẩm, biến thể, tồn kho và trạng thái bán." },
      { property: "og:title", content: "Quản lý sản phẩm — Wolf Calie Admin" },
      { property: "og:description", content: "Danh sách sản phẩm, biến thể, tồn kho và trạng thái bán." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("ALL");
  const [brand, setBrand] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [stock, setStock] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [selected, setSelected] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const rows = useMemo(() => {
    const list = products.filter((p) => {
      if (cat !== "ALL" && p.categoryId !== Number(cat)) return false;
      if (brand !== "ALL" && p.brandId !== Number(brand)) return false;
      if (status !== "ALL" && p.isActive !== (status === "ACTIVE")) return false;
      const s = productStock(p);
      if (stock === "IN" && s <= 0) return false;
      if (stock === "OUT" && s !== 0) return false;
      if (stock === "LOW" && !(s > 0 && s < 10)) return false;
      if (q) {
        const t = q.toLowerCase();
        return p.name.toLowerCase().includes(t) || p.variants.some((v) => v.sku.toLowerCase().includes(t));
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "price") return (b.variants[0]?.price ?? 0) - (a.variants[0]?.price ?? 0);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [q, cat, brand, status, stock, sort]);

  const pageRows = paginate(rows, page, pageSize);

  return (
    <>
      <PageHeader
        title="Quản lý sản phẩm"
        description="Toàn bộ sản phẩm đang kinh doanh."
        actions={
          <Button asChild size="sm">
            <Link to="/admin/products/create"><Plus className="size-4" /> Thêm sản phẩm</Link>
          </Button>
        }
      />

      <Panel bodyClassName="p-0">
        <DataToolbar>
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Tìm tên sản phẩm hoặc SKU" className="pl-8" />
          </div>
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả danh mục</SelectItem>
              {categories.map((c) => (<SelectItem key={c.id} value={String(c.id)}>{c.parentId ? "↳ " : ""}{c.name}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={brand} onValueChange={setBrand}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả thương hiệu</SelectItem>
              {brands.map((b) => (<SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi trạng thái</SelectItem>
              <SelectItem value="ACTIVE">Đang bán</SelectItem>
              <SelectItem value="INACTIVE">Ngừng bán</SelectItem>
            </SelectContent>
          </Select>
          <Select value={stock} onValueChange={setStock}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi tồn kho</SelectItem>
              <SelectItem value="IN">Còn hàng</SelectItem>
              <SelectItem value="LOW">Sắp hết</SelectItem>
              <SelectItem value="OUT">Hết hàng</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Mới nhất</SelectItem>
              <SelectItem value="oldest">Cũ nhất</SelectItem>
              <SelectItem value="name">Tên A → Z</SelectItem>
              <SelectItem value="price">Giá cao → thấp</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không có sản phẩm phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10" />
                <TableHead>Sản phẩm</TableHead>
                <TableHead className="hidden md:table-cell">SKU</TableHead>
                <TableHead className="hidden lg:table-cell">Danh mục</TableHead>
                <TableHead className="hidden lg:table-cell">Thương hiệu</TableHead>
                <TableHead className="text-right">Giá</TableHead>
                <TableHead className="text-right">Tồn kho</TableHead>
                <TableHead>Đang bán</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((p) => {
                const prices = p.variants.map((v) => v.salePrice ?? v.price);
                const min = prices.length ? Math.min(...prices) : 0;
                const max = prices.length ? Math.max(...prices) : 0;
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Checkbox
                        checked={selected.includes(p.id)}
                        onCheckedChange={() => setSelected((s) => s.includes(p.id) ? s.filter((x) => x !== p.id) : [...s, p.id])}
                        aria-label={`Chọn ${p.name}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Thumb src={primaryImage(p)} alt={p.name} className="size-12" />
                        <div>
                          <Link to="/admin/products/$id/edit" params={{ id: String(p.id) }} className="text-sm font-medium hover:text-accent hover:underline">{p.name}</Link>
                          <p className="text-xs text-muted-foreground">{formatDate(p.createdAt)}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">{p.variants[0]?.sku ?? "—"}</TableCell>
                    <TableCell className="hidden text-sm lg:table-cell">{categoryById(p.categoryId)?.name ?? "—"}</TableCell>
                    <TableCell className="hidden text-sm lg:table-cell">{brandById(p.brandId)?.name ?? "—"}</TableCell>
                    <TableCell className="text-right text-sm">{min === max ? formatVnd(min) : `${formatVnd(min)} – ${formatVnd(max)}`}</TableCell>
                    <TableCell className="text-right"><StockBadge stock={productStock(p)} /></TableCell>
                    <TableCell>
                      <Switch defaultChecked={p.isActive} onCheckedChange={() => toast.success("Đã đổi trạng thái sản phẩm")} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="icon" variant="ghost">
                        <Link to="/admin/products/$id/edit" params={{ id: String(p.id) }} aria-label="Sửa"><Pencil className="size-4" /></Link>
                      </Button>
                      <Button size="icon" variant="ghost" aria-label="Xóa" onClick={() => toast.success("Đã xóa sản phẩm (dữ liệu mẫu)")}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-2">
          <Button variant="outline" size="sm" disabled={selected.length === 0} onClick={() => { toast.success(`Đã xóa ${selected.length} sản phẩm`); setSelected([]); }}>
            Xóa hàng loạt ({selected.length})
          </Button>
          <Button variant="ghost" size="sm" disabled={selected.length === 0} onClick={() => toast.success("Đã đổi trạng thái hàng loạt")}>Bật / tắt hàng loạt</Button>
        </div>

        <TablePagination total={rows.length} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} unit="sản phẩm" />
      </Panel>
    </>
  );
}
