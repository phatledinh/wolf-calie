import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Plus, Search, X } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  DataToolbar,
  EmptyState,
  PageHeader,
  Panel,
} from "@/components/admin/ui-kit";
import { Field, FormGrid } from "@/components/admin/form-kit";
import { promotions, products, type DiscountType } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/format";

export const Route = createFileRoute("/admin/promotions/$id/edit")({
  head: () => ({
    meta: [{ title: "Sửa chương trình khuyến mãi — Wolf Calie Admin" }],
  }),
  component: PromotionEditPage,
});

function PromotionEditPage() {
  const navigate = useNavigate();
  const { id } = Route.useParams();
  const promotion = promotions.find((p) => p.id === Number(id));
  
  const [name, setName] = useState(promotion?.name || "");
  const [description, setDescription] = useState(promotion?.description || "");
  const [discountType, setDiscountType] = useState<DiscountType>(promotion?.discountType || "PERCENTAGE");
  const [discountValue, setDiscountValue] = useState(promotion ? String(promotion.discountValue) : "");
  const [startDate, setStartDate] = useState(promotion ? promotion.startDate.slice(0, 16) : new Date().toISOString().slice(0, 16));
  const [endDate, setEndDate] = useState(promotion ? promotion.endDate.slice(0, 16) : new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16));
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>(promotion?.productIds || []);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!promotion) {
      toast.error("Không tìm thấy chương trình");
      navigate({ to: "/admin/promotions" });
    }
  }, [promotion, navigate]);

  if (!promotion) return null;

  const filteredProducts = products.filter((p) => 
    !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase())
  );

  const toggleProduct = (id: number) => {
    setSelectedProductIds((prev) => 
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedProductIds.length === filteredProducts.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(filteredProducts.map((p) => p.id));
    }
  };

  const handleSubmit = () => {
    if (!name.trim()) return toast.error("Vui lòng nhập tên chương trình.");
    if (!discountValue || Number(discountValue) <= 0) return toast.error("Giá trị giảm không hợp lệ.");
    if (startDate >= endDate) return toast.error("Ngày kết thúc phải sau ngày bắt đầu.");
    if (selectedProductIds.length === 0) return toast.error("Vui lòng chọn ít nhất 1 sản phẩm áp dụng.");

    // Simulate saving to DB
    toast.success("Đã lưu chiến dịch thành công");
    navigate({ to: "/admin/promotions" });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Sửa chương trình khuyến mãi"
        description="Thiết lập các thông tin cơ bản và chọn sản phẩm tham gia sale."
        breadcrumbs={[
          { label: "Khuyến mãi", to: "/admin/promotions" },
          { label: "Chỉnh sửa", active: true },
        ]}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/admin/promotions">Huỷ</Link>
            </Button>
            <Button onClick={handleSubmit}>
              <Check className="size-4" /> Lưu thay đổi
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Cột trái: Thông tin chính */}
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Thông tin chung">
            <div className="space-y-4">
              <Field label="Tên chương trình" required htmlFor="p-name">
                <Input
                  id="p-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Flash Sale 8/8"
                />
              </Field>
              
              <Field label="Mô tả" htmlFor="p-desc">
                <Textarea
                  id="p-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Nội dung hiển thị trên trang chủ (tuỳ chọn)"
                  rows={3}
                />
              </Field>

              <FormGrid>
                <Field label="Loại giảm giá" required>
                  <Select
                    value={discountType}
                    onValueChange={(v) => setDiscountType(v as DiscountType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERCENTAGE">Phần trăm (%)</SelectItem>
                      <SelectItem value="FIXED_AMOUNT">Số tiền cố định (đ)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Mức giảm mặc định" required htmlFor="p-val">
                  <div className="relative">
                    <Input
                      id="p-val"
                      type="number"
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      placeholder={discountType === "PERCENTAGE" ? "20" : "50000"}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                      {discountType === "PERCENTAGE" ? "%" : "đ"}
                    </div>
                  </div>
                </Field>
              </FormGrid>
            </div>
          </Panel>

          <Panel title="Sản phẩm áp dụng">
            <DataToolbar>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Tìm theo tên hoặc mã SKU để chọn nhanh..."
                  className="pl-8"
                />
              </div>
            </DataToolbar>

            {filteredProducts.length === 0 ? (
              <EmptyState message="Không tìm thấy sản phẩm" />
            ) : (
              <div className="max-h-[400px] overflow-y-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10 shadow-sm">
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedProductIds.length === filteredProducts.length && filteredProducts.length > 0}
                          onCheckedChange={toggleAll}
                        />
                      </TableHead>
                      <TableHead>Sản phẩm</TableHead>
                      <TableHead>Giá bán</TableHead>
                      <TableHead className="text-right">Tồn kho</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedProductIds.includes(p.id)}
                            onCheckedChange={() => toggleProduct(p.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <img src={p.imageUrl} alt={p.name} className="size-10 rounded border object-cover" />
                            <div>
                              <div className="font-medium line-clamp-1">{p.name}</div>
                              <div className="text-xs text-muted-foreground font-mono">{p.sku}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{formatCurrency(p.price)}</TableCell>
                        <TableCell className="text-right">{p.stockQuantity}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            
            <div className="mt-4 pt-4 border-t flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Đã chọn:</span>
              <span className="font-semibold text-primary">{selectedProductIds.length} sản phẩm</span>
            </div>
          </Panel>
        </div>

        {/* Cột phải: Thiết lập bổ sung */}
        <div className="space-y-6">
          <Panel title="Thời gian chạy">
            <div className="space-y-4">
              <Field label="Thời gian bắt đầu" required htmlFor="p-start">
                <Input
                  id="p-start"
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </Field>
              <Field label="Thời gian kết thúc" required htmlFor="p-end">
                <Input
                  id="p-end"
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </Field>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
