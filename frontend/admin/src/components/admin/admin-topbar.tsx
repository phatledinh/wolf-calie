import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, LogOut, PanelLeft, Search, UserCog, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { users } from "@/lib/mock-data";

const crumbLabels: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  orders: "Đơn hàng",
  products: "Sản phẩm",
  categories: "Danh mục",
  brands: "Thương hiệu",
  collections: "Bộ sưu tập",
  inventory: "Kho hàng",
  transactions: "Lịch sử giao dịch",
  users: "Người dùng",
  roles: "Vai trò",
  permissions: "Quyền",
  colors: "Màu sắc",
  sizes: "Kích cỡ",
  tags: "Tag",
  create: "Thêm mới",
  edit: "Chỉnh sửa",
};

const notifications = [
  { id: 1, title: "Đơn hàng #1024 vừa được tạo", time: "5 phút trước" },
  { id: 2, title: "Sản phẩm WC-P001-WH-M sắp hết hàng", time: "1 giờ trước" },
  { id: 3, title: "Khách hàng mới đăng ký: Đỗ Minh Khoa", time: "3 giờ trước" },
];

export function AdminTopbar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const segments = pathname.split("/").filter(Boolean);
  const admin = users[0]!;

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface px-3">
      <Link to="/admin/dashboard" className="flex items-center gap-2 pr-1">
        <span className="flex size-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
          WC
        </span>
        <span className="hidden text-sm font-semibold tracking-tight sm:inline">Wolf Calie</span>
      </Link>

      <Button variant="ghost" size="icon" onClick={onToggleSidebar} aria-label="Thu gọn menu">
        <PanelLeft className="size-4" />
      </Button>

      <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm md:flex">
        {segments.map((seg, i) => (
          <span key={`${seg}-${i}`} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-muted-foreground">/</span>}
            <span
              className={
                i === segments.length - 1
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              }
            >
              {crumbLabels[seg] ?? (/^\d+$/.test(seg) ? `#${seg}` : seg)}
            </span>
          </span>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden lg:block">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm sản phẩm, đơn hàng, người dùng..."
            className="h-9 w-72 pl-8"
            aria-label="Tìm kiếm nhanh"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label="Thông báo">
              <Bell className="size-4" />
              <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
                {notifications.length}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Thông báo</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.map((n) => (
              <DropdownMenuItem key={n.id} className="flex-col items-start gap-0.5">
                <span className="text-sm">{n.title}</span>
                <span className="text-xs text-muted-foreground">{n.time}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-muted">
              <Avatar className="size-7">
                <AvatarImage src={admin.avatar ?? undefined} alt={admin.name} />
                <AvatarFallback>{admin.name.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium sm:inline">{admin.name}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium">{admin.name}</p>
              <p className="text-xs text-muted-foreground">{admin.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserCog className="size-4" /> Thông tin cá nhân
            </DropdownMenuItem>
            <DropdownMenuItem>
              <KeyRound className="size-4" /> Đổi mật khẩu
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive">
              <LogOut className="size-4" /> Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
