import { Outlet, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <AdminTopbar onToggleSidebar={() => setCollapsed((v) => !v)} />
      <div className="flex flex-1">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] md:block">
          <AdminSidebar collapsed={collapsed} />
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-5">
            <Outlet />
          </div>
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
