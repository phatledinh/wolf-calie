import { createFileRoute } from "@tanstack/react-router";
import { ProductForm } from "@/components/admin/product-form";

export const Route = createFileRoute("/admin/products/create")({
  head: () => ({
    meta: [
      { title: "Thêm sản phẩm — Wolf Calie Admin" },
      { name: "description", content: "Tạo sản phẩm mới với biến thể, hình ảnh và thông tin SEO." },
      { property: "og:title", content: "Thêm sản phẩm — Wolf Calie Admin" },
      { property: "og:description", content: "Tạo sản phẩm mới với biến thể, hình ảnh và thông tin SEO." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <ProductForm />,
});
