import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Boxes,
  ChevronDown,
  Factory,
  FolderTree,
  Package,
  Palette,
  Ruler,
  Settings,
  Settings2,
  ShieldCheck,
  Shirt,
  Tag as TagIcon,
  Tags,
  Users,
  Megaphone,
  Ticket,
  MonitorPlay,
  FileText,
  Star,
  Truck,
  CreditCard,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { pendingOrderCount } from "@/lib/mock-data";

type Item = { title: string; to: string; icon: React.ElementType; badge?: number };
type Group = { title: string; icon: React.ElementType; items: Item[] };

const mainItems: Item[] = [
  { title: "Dashboard", to: "/admin/dashboard", icon: BarChart3 },
  { title: "Đơn hàng", to: "/admin/orders", icon: Package, badge: pendingOrderCount },
  { title: "Đánh giá", to: "/admin/reviews", icon: Star },
  { title: "Sản phẩm", to: "/admin/products", icon: Shirt },
  { title: "Danh mục", to: "/admin/categories", icon: FolderTree },
  { title: "Thương hiệu", to: "/admin/brands", icon: TagIcon },
  { title: "Bộ sưu tập", to: "/admin/collections", icon: Palette },
  { title: "Kho hàng", to: "/admin/inventory", icon: Factory },
  { title: "Người dùng", to: "/admin/users", icon: Users },
];

const groups: Group[] = [
  {
    title: "Khuyến mãi",
    icon: Megaphone,
    items: [
      { title: "Voucher", to: "/admin/vouchers", icon: Ticket },
      { title: "Chương trình", to: "/admin/promotions", icon: Megaphone },
    ],
  },
  {
    title: "Nội dung",
    icon: MonitorPlay,
    items: [
      { title: "Banners", to: "/admin/banners", icon: MonitorPlay },
      { title: "Bài viết", to: "/admin/posts", icon: FileText },
    ],
  },
  {
    title: "Phân quyền",
    icon: ShieldCheck,
    items: [
      { title: "Vai trò", to: "/admin/roles", icon: ShieldCheck },
      { title: "Quyền", to: "/admin/permissions", icon: ShieldCheck },
    ],
  },
  {
    title: "Thuộc tính",
    icon: Settings2,
    items: [
      { title: "Màu sắc", to: "/admin/colors", icon: Palette },
      { title: "Kích cỡ", to: "/admin/sizes", icon: Ruler },
      { title: "Tag", to: "/admin/tags", icon: Tags },
    ],
  },
  {
    title: "Hệ thống",
    icon: Settings,
    items: [
      { title: "Cài đặt chung", to: "/admin/settings/general", icon: Settings },
      { title: "Vận chuyển", to: "/admin/settings/shipping", icon: Truck },
      { title: "Thanh toán", to: "/admin/settings/payment", icon: CreditCard },
    ],
  },
];

export function AdminSidebar({ collapsed }: { collapsed: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) => pathname === to || pathname.startsWith(to + "/");

  return (
    <nav
      className={cn(
        "flex h-full flex-col gap-1 overflow-y-auto border-r border-sidebar-border bg-sidebar px-2 py-3 transition-[width] duration-200",
        collapsed ? "w-16" : "w-60",
      )}
      aria-label="Điều hướng quản trị"
    >
      {mainItems.map((item) => (
        <SideLink key={item.to} item={item} collapsed={collapsed} active={isActive(item.to)} />
      ))}

      <div className="my-2 h-px bg-sidebar-border" />

      {groups.map((group) => (
        <SideGroup
          key={group.title}
          group={group}
          collapsed={collapsed}
          isActive={isActive}
          defaultOpen={group.items.some((i) => isActive(i.to))}
        />
      ))}
    </nav>
  );
}

function SideLink({
  item,
  collapsed,
  active,
  nested,
}: {
  item: Item;
  collapsed: boolean;
  active: boolean;
  nested?: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      title={item.title}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent",
        active && "bg-sidebar-accent text-sidebar-accent-foreground",
        nested && !collapsed && "pl-9",
      )}
    >
      <Icon className={cn("size-4 shrink-0", nested && !collapsed && "hidden")} />
      {!collapsed && <span className="truncate">{item.title}</span>}
      {!collapsed && item.badge ? (
        <span className="ml-auto rounded-full bg-warning/25 px-1.5 py-0.5 text-[11px] font-semibold text-warning-foreground">
          {item.badge}
        </span>
      ) : null}
    </Link>
  );
}

function SideGroup({
  group,
  collapsed,
  isActive,
  defaultOpen,
}: {
  group: Group;
  collapsed: boolean;
  isActive: (to: string) => boolean;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const Icon = group.icon;

  if (collapsed) {
    return (
      <div className="flex flex-col gap-1">
        {group.items.map((i) => (
          <SideLink key={i.to} item={i} collapsed active={isActive(i.to)} />
        ))}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
      >
        <Icon className="size-4 shrink-0" />
        <span>{group.title}</span>
        <ChevronDown
          className={cn("ml-auto size-4 transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div className="mt-0.5 flex flex-col gap-0.5">
          {group.items.map((i) => (
            <SideLink key={i.to} item={i} collapsed={false} active={isActive(i.to)} nested />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export const sidebarIcons = { Boxes };
