import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Star, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { reviews as seedReviews, users, products, type Review, type ReviewStatus } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/reviews/")({
  head: () => ({
    meta: [
      { title: "Đánh giá & Bình luận — Wolf Calie Admin" },
      { name: "description", content: "Quản lý và phản hồi đánh giá sản phẩm của khách hàng." },
    ],
  }),
  component: ReviewsPage,
});

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn("size-3.5", s <= rating ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted")}
        />
      ))}
    </div>
  );
}

function ReviewsPage() {
  const [rows, setRows] = useState<Review[]>(seedReviews);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [ratingFilter, setRatingFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState("");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
        if (ratingFilter !== "ALL" && r.rating !== parseInt(ratingFilter, 10)) return false;
        if (!t) return true;
        const user = users.find((u) => u.id === r.userId);
        const product = products.find((p) => p.id === r.productId);
        return (
          r.content.toLowerCase().includes(t) ||
          user?.fullName.toLowerCase().includes(t) ||
          product?.name.toLowerCase().includes(t)
        );
      })
      .sort((a, b) => b.id - a.id);
  }, [rows, q, statusFilter, ratingFilter]);

  const pageRows = paginate(filtered, page, pageSize);

  const openDetail = (r: Review) => {
    setSelected(r);
    setReplyText(r.reply || "");
    setOpen(true);
  };

  const handleUpdateStatus = (newStatus: ReviewStatus) => {
    if (!selected) return;
    setRows((prev) => prev.map((r) => (r.id === selected.id ? { ...r, status: newStatus } : r)));
    setSelected({ ...selected, status: newStatus });
    toast.success("Đã cập nhật trạng thái");
  };

  const handleReply = () => {
    if (!selected) return;
    if (!replyText.trim()) return toast.error("Vui lòng nhập nội dung phản hồi.");
    
    setRows((prev) => prev.map((r) => (r.id === selected.id ? { ...r, reply: replyText.trim(), status: r.status === "PENDING" ? "APPROVED" : r.status } : r)));
    toast.success("Đã gửi phản hồi");
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Đánh giá & Bình luận"
        description="Kiểm duyệt và phản hồi đánh giá trải nghiệm mua hàng."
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
              placeholder="Tìm theo nội dung, người dùng, hoặc tên sản phẩm..."
              className="pl-8"
            />
          </div>
          <Select
            value={ratingFilter}
            onValueChange={(v) => {
              setRatingFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Mọi số sao</SelectItem>
              {[5, 4, 3, 2, 1].map((s) => (
                <SelectItem key={s} value={String(s)}>{s} sao</SelectItem>
              ))}
            </SelectContent>
          </Select>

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
              <SelectItem value="PENDING">Chờ duyệt</SelectItem>
              <SelectItem value="APPROVED">Đã duyệt</SelectItem>
              <SelectItem value="REJECTED">Bị ẩn</SelectItem>
            </SelectContent>
          </Select>
        </DataToolbar>

        {pageRows.length === 0 ? (
          <EmptyState message="Không có đánh giá phù hợp" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Đánh giá</TableHead>
                <TableHead>Sản phẩm</TableHead>
                <TableHead className="w-32">Khách hàng</TableHead>
                <TableHead className="w-32">Ngày tạo</TableHead>
                <TableHead className="w-28">Trạng thái</TableHead>
                <TableHead className="w-24 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((r) => {
                const user = users.find((u) => u.id === r.userId);
                const product = products.find((p) => p.id === r.productId);

                let Badge = <ToneBadge variant="info">Chờ duyệt</ToneBadge>;
                if (r.status === "APPROVED") Badge = <ToneBadge variant="success">Đã duyệt</ToneBadge>;
                else if (r.status === "REJECTED") Badge = <ToneBadge variant="danger">Bị ẩn</ToneBadge>;

                return (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <RatingStars rating={r.rating} />
                        <div className="line-clamp-2 text-sm max-w-sm mt-1">{r.content}</div>
                        {r.imageUrls.length > 0 && (
                          <div className="text-[11px] text-muted-foreground mt-0.5">
                            Có đính kèm {r.imageUrls.length} ảnh
                          </div>
                        )}
                        {r.reply && (
                          <div className="text-[11px] text-primary/80 flex items-center gap-1 mt-0.5 font-medium">
                            <MessageSquare className="size-3" /> Đã trả lời
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {product?.imageUrl && (
                          <img src={product.imageUrl} alt={product.name} className="size-8 rounded object-cover border" />
                        )}
                        <div>
                          <div className="font-medium text-sm line-clamp-1">{product?.name || "Không rõ"}</div>
                          <div className="text-xs text-muted-foreground font-mono">{product?.sku}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-sm line-clamp-1">{user?.fullName}</div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(r.createdAt)}
                    </TableCell>
                    <TableCell>{Badge}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openDetail(r)}>
                          Chi tiết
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
          unit="đánh giá"
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Chi tiết Đánh giá</DialogTitle>
                <DialogDescription>
                  Xem nội dung chi tiết và viết phản hồi cho khách hàng.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Product & User Info */}
                <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-muted-foreground text-xs mb-1">Khách hàng</div>
                      <div className="font-medium">{users.find((u) => u.id === selected.userId)?.fullName}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs mb-1">Sản phẩm</div>
                      <div className="font-medium line-clamp-1">{products.find((p) => p.id === selected.productId)?.name}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs mb-1">Ngày tạo</div>
                      <div>{formatDate(selected.createdAt)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs mb-1">Trạng thái</div>
                      <div className="flex items-center gap-2 mt-1">
                        {selected.status === "PENDING" && <ToneBadge variant="info">Chờ duyệt</ToneBadge>}
                        {selected.status === "APPROVED" && <ToneBadge variant="success">Đã duyệt</ToneBadge>}
                        {selected.status === "REJECTED" && <ToneBadge variant="danger">Bị ẩn</ToneBadge>}
                        
                        {selected.status !== "APPROVED" && (
                          <Button variant="outline" size="sm" className="h-6 text-[11px] px-2" onClick={() => handleUpdateStatus("APPROVED")}>
                            Duyệt
                          </Button>
                        )}
                        {selected.status !== "REJECTED" && (
                          <Button variant="outline" size="sm" className="h-6 text-[11px] px-2" onClick={() => handleUpdateStatus("REJECTED")}>
                            Ẩn
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Review Content */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <RatingStars rating={selected.rating} />
                    <span className="font-medium text-sm">{selected.rating}/5 sao</span>
                  </div>
                  <p className="text-sm leading-relaxed">{selected.content}</p>
                  
                  {selected.imageUrls.length > 0 && (
                    <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                      {selected.imageUrls.map((url, idx) => (
                        <a key={idx} href={url} target="_blank" rel="noreferrer">
                          <img src={url} alt={`Review ${idx}`} className="size-20 rounded border object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reply Section */}
                <div className="space-y-3 border-t pt-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <MessageSquare className="size-4" /> 
                    Phản hồi từ Cửa hàng
                  </h4>
                  <Textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Nhập câu trả lời của bạn..."
                    rows={4}
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)}>Đóng</Button>
                    <Button onClick={handleReply}>Gửi phản hồi</Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
