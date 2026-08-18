import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader, Panel } from "@/components/admin/ui-kit";
import { Field, FormGrid, UploadBox } from "@/components/admin/form-kit";
import { slugify } from "@/lib/format";
import {
  brands,
  categories,
  collections,
  colors,
  sizes,
  tags,
  type Product,
  type Variant,
} from "@/lib/mock-data";

let tempId = 9000;

export function ProductForm({ product }: { product?: Product }) {
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [selectedCollections, setSelectedCollections] = useState<number[]>(
    product?.collectionIds ?? [],
  );
  const [selectedTags, setSelectedTags] = useState<number[]>(product?.tagIds ?? []);
  const [variants, setVariants] = useState<Variant[]>(product?.variants ?? []);
  const [images, setImages] = useState(product?.images ?? []);

  const updateVariant = (id: number, patch: Partial<Variant>) =>
    setVariants((vs) => vs.map((v) => (v.id === id ? { ...v, ...patch } : v)));

  const toggle = (list: number[], id: number, set: (v: number[]) => void) =>
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  return (
    <>
      <PageHeader
        title={product ? `Sửa: ${product.name}` : "Thêm sản phẩm mới"}
        description="Thông tin cơ bản, biến thể, hình ảnh và SEO."
        backTo="/admin/products"
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/products">Hủy</Link>
            </Button>
            <Button size="sm" onClick={() => toast.success("Đã lưu sản phẩm (dữ liệu mẫu)")}>
              Lưu sản phẩm
            </Button>
          </>
        }
      />

      <Tabs defaultValue="basic">
        <TabsList>
          <TabsTrigger value="basic">Thông tin cơ bản</TabsTrigger>
          <TabsTrigger value="variants">Biến thể</TabsTrigger>
          <TabsTrigger value="images">Hình ảnh</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="mt-4">
          <Panel title="Thông tin cơ bản">
            <FormGrid>
              <Field label="Tên sản phẩm" required htmlFor="p-name">
                <Input
                  id="p-name"
                  value={name}
                  maxLength={255}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slugTouched) setSlug(slugify(e.target.value));
                  }}
                  placeholder="Áo Polo Wolf Signature"
                />
              </Field>
              <Field label="Slug" required htmlFor="p-slug" hint="Tự sinh từ tên, có thể chỉnh tay.">
                <Input
                  id="p-slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                />
              </Field>
              <Field label="Danh mục" required>
                <Select defaultValue={product ? String(product.categoryId) : ""}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.parentId ? "↳ " : ""}
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Thương hiệu">
                <Select defaultValue={product?.brandId ? String(product.brandId) : ""}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn thương hiệu" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((b) => (
                      <SelectItem key={b.id} value={String(b.id)}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Bộ sưu tập">
                <div className="flex flex-wrap gap-3 rounded-md border border-input p-3">
                  {collections.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={selectedCollections.includes(c.id)}
                        onCheckedChange={() =>
                          toggle(selectedCollections, c.id, setSelectedCollections)
                        }
                      />
                      {c.name}
                    </label>
                  ))}
                </div>
              </Field>
              <Field label="Tags">
                <div className="flex flex-wrap gap-3 rounded-md border border-input p-3">
                  {tags.map((t) => (
                    <label key={t.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={selectedTags.includes(t.id)}
                        onCheckedChange={() => toggle(selectedTags, t.id, setSelectedTags)}
                      />
                      {t.name}
                    </label>
                  ))}
                </div>
              </Field>
              <Field label="Mô tả" className="md:col-span-2">
                <Textarea
                  rows={6}
                  defaultValue={product?.description ?? ""}
                  placeholder="Mô tả chi tiết sản phẩm..."
                />
              </Field>
            </FormGrid>
            <div className="mt-4 flex items-center gap-3 rounded-md border border-border p-3">
              <Switch id="p-active" checked={isActive} onCheckedChange={setIsActive} />
              <Label htmlFor="p-active" className="text-sm">
                {isActive ? "Đang bán" : "Ngừng bán"}
              </Label>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="variants" className="mt-4">
          <Panel
            title="Biến thể sản phẩm"
            actions={
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setVariants((vs) => [
                    ...vs,
                    {
                      id: ++tempId,
                      sku: "",
                      colorId: null,
                      sizeId: null,
                      price: 0,
                      salePrice: null,
                      stock: 0,
                    },
                  ])
                }
              >
                <Plus className="size-4" /> Thêm biến thể
              </Button>
            }
            bodyClassName="p-0"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU *</TableHead>
                  <TableHead>Màu</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Giá gốc *</TableHead>
                  <TableHead>Giá KM</TableHead>
                  <TableHead>Tồn kho *</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {variants.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">
                      Chưa có biến thể nào.
                    </TableCell>
                  </TableRow>
                ) : (
                  variants.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell>
                        <Input
                          value={v.sku}
                          maxLength={100}
                          onChange={(e) => updateVariant(v.id, { sku: e.target.value })}
                          placeholder="WC-P001-BK-L"
                          className="h-9 w-40"
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={v.colorId ? String(v.colorId) : ""}
                          onValueChange={(val) => updateVariant(v.id, { colorId: Number(val) })}
                        >
                          <SelectTrigger className="h-9 w-32">
                            <SelectValue placeholder="Màu" />
                          </SelectTrigger>
                          <SelectContent>
                            {colors.map((c) => (
                              <SelectItem key={c.id} value={String(c.id)}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={v.sizeId ? String(v.sizeId) : ""}
                          onValueChange={(val) => updateVariant(v.id, { sizeId: Number(val) })}
                        >
                          <SelectTrigger className="h-9 w-24">
                            <SelectValue placeholder="Size" />
                          </SelectTrigger>
                          <SelectContent>
                            {sizes.map((s) => (
                              <SelectItem key={s.id} value={String(s.id)}>
                                {s.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={v.price}
                          onChange={(e) => updateVariant(v.id, { price: Number(e.target.value) })}
                          className="h-9 w-28"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={v.salePrice ?? ""}
                          onChange={(e) =>
                            updateVariant(v.id, {
                              salePrice: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                          className="h-9 w-28"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={v.stock}
                          min={0}
                          onChange={(e) => updateVariant(v.id, { stock: Number(e.target.value) })}
                          className="h-9 w-24"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setVariants((vs) => vs.filter((x) => x.id !== v.id))}
                          aria-label="Xóa biến thể"
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Panel>
        </TabsContent>

        <TabsContent value="images" className="mt-4">
          <Panel title="Hình ảnh sản phẩm" description="Ảnh đầu tiên được đánh dấu ⭐ là ảnh chính.">
            <UploadBox />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((im) => (
                <figure
                  key={im.id}
                  className="group relative overflow-hidden rounded-md border border-border"
                >
                  <img src={im.imageUrl} alt="Ảnh sản phẩm" className="aspect-square w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-background/85 px-2 py-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setImages((list) =>
                          list.map((x) => ({ ...x, isPrimary: x.id === im.id })),
                        )
                      }
                      className={im.isPrimary ? "font-semibold text-accent" : "text-muted-foreground"}
                    >
                      {im.isPrimary ? "⭐ Ảnh chính" : "Đặt làm chính"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setImages((list) => list.filter((x) => x.id !== im.id))}
                      aria-label="Xóa ảnh"
                    >
                      <Trash2 className="size-3.5 text-destructive" />
                    </button>
                  </div>
                </figure>
              ))}
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="seo" className="mt-4">
          <Panel title="SEO">
            <Field label="Keywords" hint="Tối đa 500 ký tự, phân tách bằng dấu phẩy.">
              <Input maxLength={500} defaultValue={product?.keywords ?? ""} placeholder="áo polo, wolf calie" />
            </Field>
          </Panel>
        </TabsContent>
      </Tabs>
    </>
  );
}
