import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Truck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { toast } from "sonner";
import { PageHeader, Panel, Thumb } from "@/components/admin/ui-kit";
import {
  DeliveryStatusBadge,
  OrderStatusBadge,
  PaymentMethodBadge,
  PaymentStatusBadge,
} from "@/components/admin/badges";
import { Field, FormGrid } from "@/components/admin/form-kit";
import { formatDateTime, formatVnd } from "@/lib/format";
import { orderById, orderStatusLabel, type Order, type OrderStatus } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/orders/$id")({
  loader: ({ params }): { order: Order } => {
    const order = orderById(Number(params.id));
    if (!order) throw notFound();
    return { order };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Không tìm thấy đơn hàng — Wolf Calie Admin" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `Đơn hàng #${loaderData.order.id} — Wolf Calie Admin`;
    return {
      meta: [
        { title },
        { name: "description", content: `Chi tiết đơn hàng #${loaderData.order.id} của ${loaderData.order.receiverName}.` },
        { property: "og:title", content: title },
        { property: "og:description", content: "Chi tiết đơn hàng, thanh toán, vận chuyển và lịch sử trạng thái." },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: () => (
    <Panel>
      <p className="text-sm text-muted-foreground">Không tìm thấy đơn hàng này.</p>
    </Panel>
  ),
  errorComponent: ({ error }) => (
    <Panel>
      <p className="text-sm text-destructive">{error.message}</p>
    </Panel>
  ),
  component: OrderDetailPage,
});

const nextActions: Record<OrderStatus, { to: OrderStatus; label: string }[]> = {
  PENDING: [
    { to: "PROCESSING", label: "Xác nhận đơn" },
    { to: "CANCELLED", label: "Hủy đơn" },
  ],
  PROCESSING: [
    { to: "SHIPPED", label: "Giao cho ĐVVC" },
    { to: "CANCELLED", label: "Hủy đơn" },
  ],
  SHIPPED: [{ to: "DELIVERED", label: "Đã giao" }],
  DELIVERED: [{ to: "RETURNED", label: "Hoàn trả" }],
  CANCELLED: [],
  RETURNED: [],
};

function OrderDetailPage() {
  const { order } = Route.useLoaderData() as { order: Order };
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelConfirmed, setCancelConfirmed] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const actions = nextActions[status];

  const apply = (to: OrderStatus) => {
    if (to === "CANCELLED") {
      setCancelOpen(true);
      return;
    }
    setStatus(to);
    toast.success(`Đã cập nhật trạng thái: ${orderStatusLabel[to]}`);
  };

  return (
    <>
      <PageHeader
        title={`Đơn hàng #${order.id}`}
        description={`Đặt lúc ${formatDateTime(order.createdAt)}`}
        backTo="/admin/orders"
        actions={
          <>
            {actions.map((a) => (
              <Button
                key={a.to}
                size="sm"
                variant={a.to === "CANCELLED" ? "outline" : "default"}
                onClick={() => apply(a.to)}
              >
                {a.to === "CANCELLED" ? <XCircle className="size-4" /> : null}
                {a.label}
              </Button>
            ))}
            {(status === "PROCESSING" || status === "SHIPPED") && (
              <DeliveryDialog defaultProvider={order.delivery.provider} />
            )}
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Thông tin đơn hàng">
          <dl className="grid gap-3 text-sm">
            <Row label="Mã đơn" value={`#${order.id}`} />
            <Row label="Trạng thái" value={<OrderStatusBadge status={status} />} />
            <Row label="Ngày đặt" value={formatDateTime(order.createdAt)} />
            <Row
              label="Ghi chú KH"
              value={
                order.note ? (
                  order.note
                ) : (
                  <span className="italic text-muted-foreground">Không có ghi chú</span>
                )
              }
            />
            {status === "CANCELLED" ? (
              <Row label="Lý do hủy" value={cancelReason || order.cancelReason || "—"} />
            ) : null}
          </dl>
        </Panel>

        <Panel title="Thông tin giao hàng">
          <dl className="grid gap-3 text-sm">
            <Row label="Người nhận" value={order.receiverName} />
            <Row label="Số điện thoại" value={order.receiverPhone} />
            <Row label="Tỉnh / Thành" value={order.province} />
            <Row label="Quận / Huyện" value={order.district} />
            <Row label="Phường / Xã" value={order.ward} />
            <Row label="Địa chỉ chi tiết" value={order.streetAddress} />
            <Row label="Dự kiến giao" value={formatDateTime(order.estimatedDelivery)} />
          </dl>
        </Panel>

        <Panel title="Thanh toán">
          <dl className="grid gap-3 text-sm">
            <Row label="Phương thức" value={<PaymentMethodBadge method={order.payment.method} />} />
            <Row label="Trạng thái" value={<PaymentStatusBadge status={order.payment.status} />} />
            <Row label="Số tiền" value={formatVnd(order.payment.amount)} />
            <Row label="Mã giao dịch" value={order.payment.transactionId ?? "—"} />
            <Row label="Thời gian TT" value={formatDateTime(order.payment.paidAt)} />
            {order.payment.refundAmount ? (
              <Row
                label="Hoàn tiền"
                value={`${formatVnd(order.payment.refundAmount)} · ${order.payment.refundReason ?? ""}`}
              />
            ) : null}
          </dl>
        </Panel>

        <Panel title="Vận chuyển">
          <dl className="grid gap-3 text-sm">
            <Row label="Đơn vị vận chuyển" value={order.delivery.provider} />
            <Row label="Phương thức ship" value={order.delivery.shippingMethod} />
            <Row label="Mã vận đơn" value={order.delivery.trackingCode ?? "—"} />
            <Row label="Trạng thái" value={<DeliveryStatusBadge status={order.delivery.status} />} />
            <Row label="Phí ship thực" value={formatVnd(order.delivery.actualShippingFee)} />
            <Row label="Ngày giao" value={formatDateTime(order.delivery.shippedAt)} />
            <Row label="Ngày nhận" value={formatDateTime(order.delivery.deliveredAt)} />
            {order.delivery.returnedAt ? (
              <Row label="Ngày trả" value={formatDateTime(order.delivery.returnedAt)} />
            ) : null}
          </dl>
        </Panel>
      </div>

      <Panel title="Danh sách sản phẩm" bodyClassName="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sản phẩm</TableHead>
              <TableHead>Biến thể</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="text-right">Đơn giá</TableHead>
              <TableHead className="text-right">SL</TableHead>
              <TableHead className="text-right">Thành tiền</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((it) => (
              <TableRow key={it.sku}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Thumb src={it.image} alt={it.productName} />
                    <span className="text-sm font-medium">{it.productName}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{it.variantName}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{it.sku}</TableCell>
                <TableCell className="text-right text-sm">{formatVnd(it.price)}</TableCell>
                <TableCell className="text-right text-sm">{it.quantity}</TableCell>
                <TableCell className="text-right text-sm font-medium">
                  {formatVnd(it.price * it.quantity)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="ml-auto w-full max-w-sm space-y-2 border-t border-border p-4 text-sm">
          <SumRow label="Tạm tính" value={formatVnd(order.subtotal)} />
          <SumRow label="Giảm giá" value={formatVnd(order.discountAmount)} />
          <SumRow label="Phí vận chuyển" value={formatVnd(order.shippingFee)} />
          <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
            <span>Tổng cộng</span>
            <span>{formatVnd(order.totalAmount)}</span>
          </div>
        </div>
      </Panel>

      <Panel title="Lịch sử trạng thái">
        <ol className="relative space-y-5 border-l border-border pl-5">
          {order.history.map((h, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[26px] top-1 size-2.5 rounded-full bg-accent" />
              <p className="text-sm font-medium">{h.label}</p>
              <p className="text-xs text-muted-foreground">
                {formatDateTime(h.at)} · {orderStatusLabel[h.status]}
              </p>
            </li>
          ))}
        </ol>
      </Panel>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hủy đơn hàng #{order.id}</DialogTitle>
            <DialogDescription>Hành động này không thể hoàn tác.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="Lý do hủy" htmlFor="cancel-reason">
              <Textarea
                id="cancel-reason"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Nhập lý do hủy đơn..."
              />
            </Field>
            <div className="flex items-center gap-2">
              <Checkbox
                id="confirm-cancel"
                checked={cancelConfirmed}
                onCheckedChange={(v) => setCancelConfirmed(v === true)}
              />
              <Label htmlFor="confirm-cancel" className="text-sm">
                Tôi xác nhận hủy đơn
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>
              Đóng
            </Button>
            <Button
              variant="destructive"
              disabled={!cancelConfirmed}
              onClick={() => {
                setStatus("CANCELLED");
                setCancelOpen(false);
                toast.success("Đã hủy đơn hàng");
              }}
            >
              Xác nhận hủy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DeliveryDialog({ defaultProvider }: { defaultProvider: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Truck className="size-4" /> Cập nhật vận chuyển
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cập nhật vận chuyển</DialogTitle>
          <DialogDescription>Thông tin đơn vị vận chuyển và trạng thái giao hàng.</DialogDescription>
        </DialogHeader>
        <FormGrid>
          <Field label="Đơn vị vận chuyển" required>
            <Select defaultValue={defaultProvider}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["GHTK", "GHN", "Viettel Post", "Khác"].map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Phương thức giao">
            <Select defaultValue="Tiêu chuẩn">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Nhanh">Nhanh</SelectItem>
                <SelectItem value="Tiêu chuẩn">Tiêu chuẩn</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Mã vận đơn">
            <Input placeholder="GH123456" />
          </Field>
          <Field label="Trạng thái giao hàng" required>
            <Select defaultValue="PREPARING">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PREPARING">Đang chuẩn bị</SelectItem>
                <SelectItem value="PICKED_UP">Đã lấy hàng</SelectItem>
                <SelectItem value="IN_TRANSIT">Đang vận chuyển</SelectItem>
                <SelectItem value="DELIVERED">Đã giao</SelectItem>
                <SelectItem value="RETURNED">Đã hoàn trả</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Phí ship thực tế">
            <Input type="number" placeholder="30000" />
          </Field>
        </FormGrid>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Hủy
          </Button>
          <Button
            onClick={() => {
              setOpen(false);
              toast.success("Đã cập nhật thông tin vận chuyển");
            }}
          >
            Lưu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

function SumRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
