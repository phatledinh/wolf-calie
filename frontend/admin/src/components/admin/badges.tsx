import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  deliveryStatusLabel,
  orderStatusLabel,
  paymentStatusLabel,
  txTypeLabel,
  userStatusLabel,
  type DeliveryStatus,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
  type TxType,
  type UserStatus,
} from "@/lib/mock-data";

const tone = {
  neutral: "bg-muted text-muted-foreground border-transparent",
  success: "bg-success/12 text-success border-success/25",
  warning: "bg-warning/18 text-warning-foreground border-warning/40",
  info: "bg-info/12 text-info border-info/25",
  violet: "bg-violet/12 text-violet border-violet/25",
  danger: "bg-destructive/10 text-destructive border-destructive/25",
} as const;

type Tone = keyof typeof tone;

export function ToneBadge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: Tone;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("font-medium", tone[variant], className)}>
      {children}
    </Badge>
  );
}

const orderTone: Record<OrderStatus, Tone> = {
  PENDING: "warning",
  PROCESSING: "info",
  SHIPPED: "violet",
  DELIVERED: "success",
  CANCELLED: "danger",
  RETURNED: "neutral",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <ToneBadge variant={orderTone[status]}>{orderStatusLabel[status]}</ToneBadge>;
}

const payTone: Record<PaymentStatus, Tone> = {
  PENDING: "warning",
  COMPLETED: "success",
  FAILED: "danger",
  REFUNDED: "neutral",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <ToneBadge variant={payTone[status]}>{paymentStatusLabel[status]}</ToneBadge>;
}

export function PaymentMethodBadge({ method }: { method: PaymentMethod }) {
  return <ToneBadge variant="neutral">{method}</ToneBadge>;
}

const deliveryTone: Record<DeliveryStatus, Tone> = {
  PREPARING: "warning",
  PICKED_UP: "info",
  IN_TRANSIT: "violet",
  DELIVERED: "success",
  RETURNED: "neutral",
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  return <ToneBadge variant={deliveryTone[status]}>{deliveryStatusLabel[status]}</ToneBadge>;
}

const userTone: Record<UserStatus, Tone> = {
  ACTIVE: "success",
  INACTIVE: "warning",
  BANNED: "danger",
};

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return <ToneBadge variant={userTone[status]}>{userStatusLabel[status]}</ToneBadge>;
}

const txTone: Record<TxType, Tone> = {
  IMPORT: "success",
  ORDER: "info",
  RETURN: "warning",
  ADJUSTMENT: "neutral",
};

export function TxTypeBadge({ type }: { type: TxType }) {
  return <ToneBadge variant={txTone[type]}>{txTypeLabel[type]}</ToneBadge>;
}

const methodTone: Record<string, Tone> = {
  GET: "success",
  POST: "info",
  PUT: "warning",
  DELETE: "danger",
};

export function HttpMethodBadge({ method }: { method: string }) {
  return (
    <ToneBadge variant={methodTone[method] ?? "neutral"} className="font-mono text-[11px]">
      {method}
    </ToneBadge>
  );
}

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <ToneBadge variant="danger">Hết hàng</ToneBadge>;
  if (stock < 10) return <ToneBadge variant="warning">Sắp hết · {stock}</ToneBadge>;
  return <ToneBadge variant="success">{stock}</ToneBadge>;
}

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <ToneBadge variant={active ? "success" : "neutral"}>{active ? "Đang bật" : "Đã tắt"}</ToneBadge>
  );
}

export function SlugBadge({ slug }: { slug: string }) {
  return (
    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
      {slug}
    </span>
  );
}
