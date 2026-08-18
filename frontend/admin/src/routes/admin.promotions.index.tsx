import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, Megaphone } from "lucide-react";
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
import { ToneBadge } from "@/components/admin/badges";
import { formatDate } from "@/lib/format";
import { promotions as seedPromotions, type Promotion } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/promotions/")({
  head: () => ({
    meta: [
      { title: "Chương trình khuyến mãi — Wolf Calie Admin" },
      { name: "description", content: "Quản lý các chiến dịch giảm giá sản phẩm." },
    ],
  }),
  component: PromotionsPage,
});

function PromotionsPage() {
  const [rows, setRows] = useState<Promotion[]>(seedPromotions);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [deleting, setDeleting] = useState<Promotion | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    const now = new Date().toISOString();
    return rows
      .filter((p) => {
        let status = "ACTIVE";
        if (p.status === "ENDED" || p.endDate < now) status = "ENDED";
        else if (p.startDate > now) status = "SCHEDULED";
        else if (p.status === "SCHEDULED" && p.startDate <= now && p.endDate >= now) status = "ACTIVE";

        if (statusFilter !== "ALL" && status !== statusFilter) return false;
        if (!t) return true;
        return p.name.toLowerCase().includes(t);
      })
      .sort((a, b) => b.id - a.id);
  }, [rows, q, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((p) => p.id !== deleting.id));
    toast.success(`Đã xoá chiến dịch "${deleting.name}"`);
    setDeleting(null);
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);

  return (
    <>
      <PageHeader
        title="Chương trình Khuyến mãi"
        description="Chiến dịch sale tự động áp dụng lên danh sách sản phẩm được chọn."
        actions={
          <Button size="sm" asChild>
            <Link to="/admin/promotions/create">
              <Plus className="size-4" /> Thêm chương trình
            </Link>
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
              placeholder="Tìm theo tên chiến dịch..."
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
              <SelectItem value="ACTIVE">Đang diễn ra</SelectItem>
              <SelectItem value="SCHEDULED">Sắp diễn ra</SelectItem>
              <SelectItem value="ENDED">Đã kết thúc</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy chương trình khuyến mãi phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Chương trình</TableHead>
                <TableHead>Mức giảm mặc định</TableHead>
                <TableHead className="w-32 text-center">Số sản phẩm</TableHead>
                <TableHead className="w-48">Thời gian</TableHead>
                <TableHead className="w-32">Trạng thái</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((p) => {
                const now = new Date().toISOString();
                let status = "ACTIVE";
                let StatusBadge = <ToneBadge variant="success">Đang diễn ra</ToneBadge>;
                
                if (p.status === "ENDED" || p.endDate < now) {
                  status = "ENDED";
                  StatusBadge = <ToneBadge variant="neutral">Đã kết thúc</ToneBadge>;
                } else if (p.startDate > now) {
                  status = "SCHEDULED";
                  StatusBadge = <ToneBadge variant="info">Sắp diễn ra</ToneBadge>;
                }

                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 font-medium">
                        <Megaphone className="size-4 text-muted-foreground" />
                        {p.name}
                      </div>
                      {p.description && (
                        <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{p.description}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-primary">
                        {p.discountType === "PERCENTAGE" ? `${p.discountValue}%` : formatCurrency(p.discountValue)}
                      </span>
                    </TableCell>
                    <TableCell className="text-center font-medium">
                      {p.productIds.length}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div>Bắt đầu: {formatDate(p.startDate)}</div>
                      <div>Kết thúc: {formatDate(p.endDate)}</div>
                    </TableCell>
                    <TableCell>{StatusBadge}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link to="/admin/promotions/$id/edit" params={{ id: String(p.id) }}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleting(p)}>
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
          unit="chương trình"
        />
      </Panel>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá chương trình khuyến mãi?</AlertDialogTitle>
            <AlertDialogDescription>
              Chương trình "{deleting?.name}" sẽ bị xoá hoàn toàn. Giá của các sản phẩm đang tham gia sẽ quay về mức giá gốc.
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
