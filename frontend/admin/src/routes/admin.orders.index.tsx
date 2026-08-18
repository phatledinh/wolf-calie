import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DataToolbar,
  EmptyState,
  PageHeader,
  Panel,
  TablePagination,
  paginate,
} from "@/components/admin/ui-kit";
import {
  OrderStatusBadge,
  PaymentMethodBadge,
  PaymentStatusBadge,
} from "@/components/admin/badges";
import { formatDateTime, formatVnd } from "@/lib/format";
import { orderStatusLabel, orders, type OrderStatus } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/orders/")({
  head: () => ({
    meta: [
      { title: "Quản lý đơn hàng — Wolf Calie Admin" },
      {
        name: "description",
        content: "Danh sách đơn hàng, lọc theo trạng thái, thanh toán và khoảng thời gian.",
      },
      { property: "og:title", content: "Quản lý đơn hàng — Wolf Calie Admin" },
      { property: "og:description", content: "Theo dõi và xử lý toàn bộ đơn hàng của cửa hàng." },
    ],
  }),
  component: OrdersPage,
});

const statusTabs: ("ALL" | OrderStatus)[] = [
  "ALL",
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];

function OrdersPage() {
  const [tab, setTab] = useState<string>("ALL");
  const [q, setQ] = useState("");
  const [method, setMethod] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const rows = useMemo(() => {
    let list = orders.filter((o) => {
      if (tab !== "ALL" && o.status !== tab) return false;
      if (method !== "ALL" && o.payment.method !== method) return false;
      if (from && o.createdAt.slice(0, 10) < from) return false;
      if (to && o.createdAt.slice(0, 10) > to) return false;
      if (q) {
        const t = q.toLowerCase();
        return (
          String(o.id).includes(t) ||
          o.receiverName.toLowerCase().includes(t) ||
          o.receiverPhone.includes(t)
        );
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "amount") return b.totalAmount - a.totalAmount;
      return b.createdAt.localeCompare(a.createdAt);
    });
    return list;
  }, [tab, q, method, sort, from, to]);

  const pageRows = paginate(rows, page, pageSize);

  return (
    <>
      <PageHeader title="Quản lý đơn hàng" description="Theo dõi, lọc và cập nhật trạng thái đơn." />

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
              placeholder="Tìm mã đơn, tên người nhận, SĐT"
              className="pl-8"
            />
          </div>
          <Select value={method} onValueChange={setMethod}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Thanh toán" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả thanh toán</SelectItem>
              <SelectItem value="COD">COD</SelectItem>
              <SelectItem value="VNPAY">VNPAY</SelectItem>
              <SelectItem value="MOMO">MOMO</SelectItem>
              <SelectItem value="CREDIT_CARD">Thẻ tín dụng</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-40"
            aria-label="Từ ngày"
          />
          <Input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-40"
            aria-label="Đến ngày"
          />
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Mới nhất</SelectItem>
              <SelectItem value="oldest">Cũ nhất</SelectItem>
              <SelectItem value="amount">Tổng tiền cao → thấp</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        <div className="border-b border-border px-4 py-2">
          <Tabs
            value={tab}
            onValueChange={(v) => {
              setTab(v);
              setPage(1);
            }}
          >
            <TabsList className="flex-wrap">
              {statusTabs.map((s) => (
                <TabsTrigger key={s} value={s}>
                  {s === "ALL" ? "Tất cả" : orderStatusLabel[s]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy đơn hàng phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã đơn</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Sản phẩm</TableHead>
                <TableHead className="text-right">Tổng tiền</TableHead>
                <TableHead>Thanh toán</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="hidden lg:table-cell">Ngày đặt</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>
                    <Link
                      to="/admin/orders/$id"
                      params={{ id: String(o.id) }}
                      className="font-medium text-accent hover:underline"
                    >
                      #{o.id}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{o.receiverName}</p>
                    <p className="text-xs text-muted-foreground">{o.receiverPhone}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {o.items.length} sản phẩm
                  </TableCell>
                  <TableCell className="text-right text-sm font-medium">
                    {formatVnd(o.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <PaymentMethodBadge method={o.payment.method} />
                      <PaymentStatusBadge status={o.payment.status} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={o.status} />
                  </TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                    {formatDateTime(o.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="ghost">
                      <Link to="/admin/orders/$id" params={{ id: String(o.id) }}>
                        <Eye className="size-4" /> Xem
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <TablePagination
          total={rows.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          unit="đơn"
        />
      </Panel>
    </>
  );
}
