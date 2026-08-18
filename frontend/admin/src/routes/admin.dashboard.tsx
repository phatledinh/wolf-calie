import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader, Panel, Thumb } from "@/components/admin/ui-kit";
import { OrderStatusBadge, StockBadge } from "@/components/admin/badges";
import { formatDateTime, formatVnd } from "@/lib/format";
import {
  inventoryRows,
  orders,
  primaryImage,
  products,
  revenueSeries,
  users,
} from "@/lib/mock-data";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard quản trị — Wolf Calie" },
      {
        name: "description",
        content: "Tổng quan doanh thu, đơn hàng, sản phẩm bán chạy và cảnh báo tồn kho Wolf Calie.",
      },
      { property: "og:title", content: "Dashboard quản trị — Wolf Calie" },
      {
        property: "og:description",
        content: "Tổng quan doanh thu, đơn hàng và tồn kho của cửa hàng Wolf Calie.",
      },
    ],
  }),
  component: DashboardPage,
});

type Range = "7d" | "30d" | "12m";

function DashboardPage() {
  const [range, setRange] = useState<Range>("7d");
  const data = revenueSeries[range];

  const revenue = revenueSeries["12m"][11]!.value;
  const prevRevenue = revenueSeries["12m"][10]!.value;
  const revenueDelta = ((revenue - prevRevenue) / prevRevenue) * 100;
  const pending = orders.filter((o) => o.status === "PENDING").length;
  const activeProducts = products.filter((p) => p.isActive).length;
  const newCustomers = users.filter((u) => u.createdAt >= "2026-08-01").length;

  const recent = [...orders].slice(0, 6);
  const topProducts = [...products].sort((a, b) => b.sold - a.sold).slice(0, 5);
  const lowStock = inventoryRows.filter((r) => r.stock < 10).sort((a, b) => a.stock - b.stock);

  return (
    <>
      <PageHeader title="Tổng quan" description="Hiệu suất kinh doanh Wolf Calie hôm nay." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Doanh thu tháng"
          value={formatVnd(revenue)}
          delta={revenueDelta}
          note="so với tháng trước"
        />
        <Kpi label="Đơn hàng mới" value={`${pending}`} note={`${orders.length} đơn trong kỳ`} />
        <Kpi label="Sản phẩm đang bán" value={`${activeProducts}`} note={`${products.length} sản phẩm`} />
        <Kpi label="Khách hàng mới" value={`${newCustomers}`} delta={12.5} note="so với tháng trước" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Biểu đồ doanh thu"
          description="Tổng giá trị đơn hàng theo thời gian"
          actions={
            <div className="flex gap-1">
              {(
                [
                  ["7d", "7 ngày"],
                  ["30d", "30 ngày"],
                  ["12m", "12 tháng"],
                ] as const
              ).map(([key, label]) => (
                <Button
                  key={key}
                  size="sm"
                  variant={range === key ? "secondary" : "ghost"}
                  onClick={() => setRange(key)}
                >
                  {label}
                </Button>
              ))}
            </div>
          }
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              {range === "12m" ? (
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis
                    tickFormatter={(v) => `${Math.round(v / 1_000_000)}tr`}
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />
                  <Tooltip
                    formatter={(v: number) => formatVnd(v)}
                    contentStyle={{ borderRadius: 8, borderColor: "var(--border)", fontSize: 12 }}
                  />
                  <Bar dataKey="value" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis
                    tickFormatter={(v) => `${Math.round(v / 1_000_000)}tr`}
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />
                  <Tooltip
                    formatter={(v: number) => formatVnd(v)}
                    contentStyle={{ borderRadius: 8, borderColor: "var(--border)", fontSize: 12 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Đơn hàng gần đây"
          actions={
            <Button asChild size="sm" variant="ghost">
              <Link to="/admin/orders">Xem tất cả</Link>
            </Button>
          }
          bodyClassName="p-0"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã đơn</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead className="text-right">Tổng tiền</TableHead>
                <TableHead>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>
                    <Link
                      to="/admin/orders/$id"
                      params={{ id: String(o.id) }}
                      className="font-medium text-accent hover:underline"
                    >
                      #{o.id}
                    </Link>
                    <p className="text-xs text-muted-foreground">{formatDateTime(o.createdAt)}</p>
                  </TableCell>
                  <TableCell className="text-sm">{o.receiverName}</TableCell>
                  <TableCell className="text-right text-sm font-medium">
                    {formatVnd(o.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={o.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Top sản phẩm bán chạy" bodyClassName="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sản phẩm</TableHead>
                <TableHead className="text-right">Đã bán</TableHead>
                <TableHead className="text-right">Doanh thu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topProducts.map((p) => {
                const price = p.variants[0]?.salePrice ?? p.variants[0]?.price ?? 0;
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Thumb src={primaryImage(p)} alt={p.name} />
                        <span className="text-sm font-medium">{p.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm">{p.sold}</TableCell>
                    <TableCell className="text-right text-sm font-medium">
                      {formatVnd(p.sold * price)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Panel>

        <Panel title="Sản phẩm sắp hết hàng" description="Biến thể có tồn kho dưới 10" bodyClassName="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sản phẩm</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Màu / Size</TableHead>
                <TableHead className="text-right">Tồn kho</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lowStock.map((r) => (
                <TableRow key={r.variantId}>
                  <TableCell className="text-sm">{r.productName}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{r.sku}</TableCell>
                  <TableCell className="text-sm">
                    {r.colorName} / {r.sizeName}
                  </TableCell>
                  <TableCell className="text-right">
                    <StockBadge stock={r.stock} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>
    </>
  );
}

function Kpi({
  label,
  value,
  delta,
  note,
}: {
  label: string;
  value: string;
  delta?: number;
  note?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="rounded-lg border border-border bg-surface p-4 shadow-card">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      <div className="mt-1.5 flex items-center gap-1.5 text-xs">
        {delta !== undefined ? (
          <span
            className={
              up ? "flex items-center gap-0.5 text-success" : "flex items-center gap-0.5 text-destructive"
            }
          >
            {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
            {Math.abs(delta).toFixed(1)}%
          </span>
        ) : null}
        {note ? <span className="text-muted-foreground">{note}</span> : null}
      </div>
    </div>
  );
}
