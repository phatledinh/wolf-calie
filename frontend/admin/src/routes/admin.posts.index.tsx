import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, FileText } from "lucide-react";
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
import { posts as seedPosts, type Post } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/posts/")({
  head: () => ({
    meta: [
      { title: "Bài viết — Wolf Calie Admin" },
      { name: "description", content: "Quản lý bài viết tin tức và blog." },
    ],
  }),
  component: PostsPage,
});

function PostsPage() {
  const [rows, setRows] = useState<Post[]>(seedPosts);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [deleting, setDeleting] = useState<Post | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((p) => {
        if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
        if (!t) return true;
        return p.title.toLowerCase().includes(t) || p.author.toLowerCase().includes(t);
      })
      .sort((a, b) => b.id - a.id);
  }, [rows, q, statusFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const confirmDelete = () => {
    if (!deleting) return;
    setRows((prev) => prev.filter((p) => p.id !== deleting.id));
    toast.success(`Đã xoá bài viết "${deleting.title}"`);
    setDeleting(null);
  };

  return (
    <>
      <PageHeader
        title="Quản lý Bài viết"
        description="Quản lý tin tức, lookbook, và blog tư vấn thời trang."
        actions={
          <Button size="sm" asChild>
            <Link to="/admin/posts/create">
              <Plus className="size-4" /> Viết bài mới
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
              placeholder="Tìm theo tiêu đề hoặc tác giả..."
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
              <SelectItem value="PUBLISHED">Đã xuất bản</SelectItem>
              <SelectItem value="DRAFT">Bản nháp</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không tìm thấy bài viết phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bài viết</TableHead>
                <TableHead>Tác giả</TableHead>
                <TableHead className="w-48">Ngày đăng</TableHead>
                <TableHead className="w-32">Trạng thái</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-16 shrink-0 overflow-hidden rounded border bg-muted">
                        <img src={p.thumbnailUrl} alt={p.title} className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <div className="font-medium line-clamp-1">{p.title}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{p.excerpt}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-sm">{p.author}</span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(p.createdAt)}
                  </TableCell>
                  <TableCell>
                    {p.status === "PUBLISHED" ? (
                      <ToneBadge variant="success">Đã xuất bản</ToneBadge>
                    ) : (
                      <ToneBadge variant="neutral">Bản nháp</ToneBadge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link to="/admin/posts/$id/edit" params={{ id: String(p.id) }}>
                          <Pencil className="size-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(p)}>
                        <Trash2 className="size-4 text-destructive" />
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
          unit="bài viết"
        />
      </Panel>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá bài viết?</AlertDialogTitle>
            <AlertDialogDescription>
              Bài viết "{deleting?.title}" sẽ bị xoá hoàn toàn khỏi hệ thống.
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
