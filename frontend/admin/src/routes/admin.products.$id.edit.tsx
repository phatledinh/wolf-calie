import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductForm } from "@/components/admin/product-form";
import { Panel } from "@/components/admin/ui-kit";
import { productById, type Product } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/products/$id/edit")({
  loader: ({ params }): { product: Product } => {
    const product = productById(Number(params.id));
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `Sửa ${loaderData.product.name} — Wolf Calie Admin` : "Không tìm thấy sản phẩm";
    return {
      meta: [
        { title },
        { name: "description", content: "Chỉnh sửa thông tin, biến thể và hình ảnh sản phẩm." },
        { property: "og:title", content: title },
        { property: "og:description", content: "Chỉnh sửa sản phẩm trong hệ thống Wolf Calie." },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: () => (<Panel><p className="text-sm text-muted-foreground">Không tìm thấy sản phẩm.</p></Panel>),
  component: EditProduct,
});

function EditProduct() {
  const { product } = Route.useLoaderData() as { product: Product };
  return <ProductForm product={product} />;
}
