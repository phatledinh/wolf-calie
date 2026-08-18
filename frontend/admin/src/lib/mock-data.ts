// Dữ liệu mẫu (mock) cho khu vực Admin – Wolf Calie.
// Thay bằng API thật (/api/v1/*) khi backend sẵn sàng.

export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED";

export type PaymentMethod = "COD" | "VNPAY" | "MOMO" | "CREDIT_CARD";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
export type DeliveryStatus =
  | "PREPARING"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "RETURNED";
export type UserStatus = "ACTIVE" | "INACTIVE" | "BANNED";
export type TxType = "IMPORT" | "ORDER" | "RETURN" | "ADJUSTMENT";

export const orderStatusLabel: Record<OrderStatus, string> = {
  PENDING: "Chờ xử lý",
  PROCESSING: "Đang xử lý",
  SHIPPED: "Đang giao",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy",
  RETURNED: "Đã trả",
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  PENDING: "Chờ thanh toán",
  COMPLETED: "Đã thanh toán",
  FAILED: "Thất bại",
  REFUNDED: "Đã hoàn tiền",
};

export const deliveryStatusLabel: Record<DeliveryStatus, string> = {
  PREPARING: "Đang chuẩn bị",
  PICKED_UP: "Đã lấy hàng",
  IN_TRANSIT: "Đang vận chuyển",
  DELIVERED: "Đã giao",
  RETURNED: "Đã hoàn trả",
};

export const userStatusLabel: Record<UserStatus, string> = {
  ACTIVE: "Hoạt động",
  INACTIVE: "Không hoạt động",
  BANNED: "Bị cấm",
};

export const txTypeLabel: Record<TxType, string> = {
  IMPORT: "Nhập hàng",
  ORDER: "Đặt hàng",
  RETURN: "Hoàn trả",
  ADJUSTMENT: "Điều chỉnh",
};

export type Color = {
  id: number;
  name: string;
  hexCode: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
};

export type Size = {
  id: number;
  name: string;
  sortOrder: number;
  createdAt: string;
};

export type Tag = {
  id: number;
  name: string;
  slug: string;
  productCount: number;
  createdAt: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
};

export type Brand = {
  id: number;
  name: string;
  slug: string;
  website: string;
  country: string;
  description: string;
  logoUrl: string | null;
  isActive: boolean;
  createdAt: string;
};

export type Collection = {
  id: number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  productIds: number[];
  createdAt: string;
};

export type Variant = {
  id: number;
  sku: string;
  colorId: number | null;
  sizeId: number | null;
  price: number;
  salePrice: number | null;
  stock: number;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  categoryId: number;
  brandId: number | null;
  collectionIds: number[];
  tagIds: number[];
  description: string;
  keywords: string;
  isActive: boolean;
  images: { id: number; imageUrl: string; isPrimary: boolean; sortOrder: number }[];
  variants: Variant[];
  sold: number;
  createdAt: string;
};

export type Permission = {
  id: number;
  name: string;
  apiPath: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  module: string;
};

export type Role = {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  permissionIds: number[];
  createdAt: string;
};

export type User = {
  id: number;
  name: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  phoneVerified: boolean;
  gender: "MALE" | "FEMALE" | "OTHER";
  birthday: string | null;
  avatar: string | null;
  roleIds: number[];
  status: UserStatus;
  lastLogin: string | null;
  createdAt: string;
};

export type OrderItem = {
  productId: number;
  productName: string;
  variantName: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: number;
  receiverName: string;
  receiverPhone: string;
  province: string;
  district: string;
  ward: string;
  streetAddress: string;
  estimatedDelivery: string | null;
  note: string;
  cancelReason: string | null;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  createdAt: string;
  payment: {
    method: PaymentMethod;
    status: PaymentStatus;
    amount: number;
    transactionId: string | null;
    paidAt: string | null;
    refundAmount: number | null;
    refundReason: string | null;
  };
  delivery: {
    provider: string;
    shippingMethod: string;
    trackingCode: string | null;
    status: DeliveryStatus;
    actualShippingFee: number | null;
    shippedAt: string | null;
    deliveredAt: string | null;
    returnedAt: string | null;
  };
  history: { at: string; label: string; status: OrderStatus }[];
  items: OrderItem[];
};

export type InventoryTx = {
  id: number;
  createdAt: string;
  sku: string;
  productName: string;
  type: TxType;
  quantity: number;
  referenceType: string | null;
  referenceId: number | null;
  createdBy: string;
};

const img = (seed: string) => `https://picsum.photos/seed/${seed}/400/400`;

export const colors: Color[] = [
  { id: 1, name: "Đen", hexCode: "#000000", sortOrder: 0, isActive: true, createdAt: "2026-01-05" },
  { id: 2, name: "Trắng", hexCode: "#FFFFFF", sortOrder: 1, isActive: true, createdAt: "2026-01-05" },
  { id: 3, name: "Đỏ đô", hexCode: "#8B0000", sortOrder: 2, isActive: true, createdAt: "2026-01-06" },
  { id: 4, name: "Xanh navy", hexCode: "#1F3864", sortOrder: 3, isActive: true, createdAt: "2026-01-06" },
  { id: 5, name: "Be", hexCode: "#D9C7A7", sortOrder: 4, isActive: false, createdAt: "2026-02-01" },
];

export const sizes: Size[] = [
  { id: 1, name: "S", sortOrder: 0, createdAt: "2026-01-05" },
  { id: 2, name: "M", sortOrder: 1, createdAt: "2026-01-05" },
  { id: 3, name: "L", sortOrder: 2, createdAt: "2026-01-05" },
  { id: 4, name: "XL", sortOrder: 3, createdAt: "2026-01-05" },
  { id: 5, name: "30", sortOrder: 4, createdAt: "2026-01-08" },
  { id: 6, name: "32", sortOrder: 5, createdAt: "2026-01-08" },
];

export const tags: Tag[] = [
  { id: 1, name: "Hàng mới", slug: "hang-moi", productCount: 12, createdAt: "2026-01-10" },
  { id: 2, name: "Bán chạy", slug: "ban-chay", productCount: 8, createdAt: "2026-01-10" },
  { id: 3, name: "Giảm giá", slug: "giam-gia", productCount: 5, createdAt: "2026-02-02" },
  { id: 4, name: "Basic", slug: "basic", productCount: 15, createdAt: "2026-02-14" },
];

export const categories: Category[] = [
  { id: 1, name: "Áo", slug: "ao", parentId: null, description: "Các loại áo", imageUrl: img("cat-ao"), sortOrder: 0, isActive: true, createdAt: "2026-01-02" },
  { id: 2, name: "Áo Polo", slug: "ao-polo", parentId: 1, description: "Áo polo nam nữ", imageUrl: img("cat-polo"), sortOrder: 1, isActive: true, createdAt: "2026-01-02" },
  { id: 3, name: "Áo Thun", slug: "ao-thun", parentId: 1, description: "Áo thun cotton", imageUrl: img("cat-thun"), sortOrder: 2, isActive: true, createdAt: "2026-01-02" },
  { id: 4, name: "Quần", slug: "quan", parentId: null, description: "Các loại quần", imageUrl: img("cat-quan"), sortOrder: 3, isActive: true, createdAt: "2026-01-03" },
  { id: 5, name: "Quần Jean", slug: "quan-jean", parentId: 4, description: "Quần jean denim", imageUrl: img("cat-jean"), sortOrder: 4, isActive: false, createdAt: "2026-01-03" },
  { id: 6, name: "Phụ kiện", slug: "phu-kien", parentId: null, description: "Mũ, thắt lưng, túi", imageUrl: img("cat-pk"), sortOrder: 5, isActive: true, createdAt: "2026-01-04" },
];

export const brands: Brand[] = [
  { id: 1, name: "Wolf Calie", slug: "wolf-calie", website: "https://wolfcalie.vn", country: "Việt Nam", description: "Thương hiệu chủ lực", logoUrl: img("brand-wc"), isActive: true, createdAt: "2026-01-02" },
  { id: 2, name: "Northline", slug: "northline", website: "https://northline.co", country: "Hoa Kỳ", description: "Streetwear nhập khẩu", logoUrl: img("brand-nl"), isActive: true, createdAt: "2026-01-12" },
  { id: 3, name: "Kanso", slug: "kanso", website: "https://kanso.jp", country: "Nhật Bản", description: "Tối giản Nhật Bản", logoUrl: img("brand-ks"), isActive: false, createdAt: "2026-02-20" },
];

export const collections: Collection[] = [
  { id: 1, name: "Thu Đông 2026", slug: "thu-dong-2026", description: "Bộ sưu tập thu đông", imageUrl: img("col-td"), startDate: "2026-08-01", endDate: "2026-12-31", isActive: true, productIds: [1, 2, 3], createdAt: "2026-07-01" },
  { id: 2, name: "Hè Rực Rỡ", slug: "he-ruc-ro", description: "Tông sáng cho mùa hè", imageUrl: img("col-he"), startDate: "2026-04-01", endDate: "2026-07-31", isActive: false, productIds: [4, 5], createdAt: "2026-03-15" },
  { id: 3, name: "Essentials", slug: "essentials", description: "Đồ cơ bản quanh năm", imageUrl: img("col-es"), startDate: null, endDate: null, isActive: true, productIds: [1, 4, 6], createdAt: "2026-01-20" },
];

export const products: Product[] = [
  {
    id: 1, name: "Áo Polo Wolf Signature", slug: "ao-polo-wolf-signature", categoryId: 2, brandId: 1,
    collectionIds: [1, 3], tagIds: [1, 2], description: "Áo polo cotton pique cao cấp, form regular.",
    keywords: "áo polo, wolf calie, polo nam", isActive: true,
    images: [
      { id: 1, imageUrl: img("p1a"), isPrimary: true, sortOrder: 0 },
      { id: 2, imageUrl: img("p1b"), isPrimary: false, sortOrder: 1 },
    ],
    variants: [
      { id: 11, sku: "WC-P001-BK-L", colorId: 1, sizeId: 3, price: 300000, salePrice: 250000, stock: 50 },
      { id: 12, sku: "WC-P001-WH-M", colorId: 2, sizeId: 2, price: 300000, salePrice: null, stock: 3 },
    ],
    sold: 128, createdAt: "2026-03-02",
  },
  {
    id: 2, name: "Áo Thun Basic Cotton", slug: "ao-thun-basic-cotton", categoryId: 3, brandId: 1,
    collectionIds: [1], tagIds: [4], description: "Áo thun 100% cotton, mềm mát.",
    keywords: "áo thun, basic", isActive: true,
    images: [{ id: 3, imageUrl: img("p2a"), isPrimary: true, sortOrder: 0 }],
    variants: [
      { id: 21, sku: "WC-T002-BK-M", colorId: 1, sizeId: 2, price: 180000, salePrice: null, stock: 80 },
      { id: 22, sku: "WC-T002-NV-L", colorId: 4, sizeId: 3, price: 180000, salePrice: 159000, stock: 12 },
    ],
    sold: 214, createdAt: "2026-03-10",
  },
  {
    id: 3, name: "Áo Hoodie Nỉ Bông", slug: "ao-hoodie-ni-bong", categoryId: 1, brandId: 2,
    collectionIds: [1], tagIds: [1], description: "Hoodie nỉ bông dày dặn cho mùa lạnh.",
    keywords: "hoodie, áo khoác", isActive: false,
    images: [{ id: 4, imageUrl: img("p3a"), isPrimary: true, sortOrder: 0 }],
    variants: [{ id: 31, sku: "NL-H003-BK-XL", colorId: 1, sizeId: 4, price: 450000, salePrice: null, stock: 0 }],
    sold: 42, createdAt: "2026-04-01",
  },
  {
    id: 4, name: "Quần Jean Slim Fit", slug: "quan-jean-slim-fit", categoryId: 5, brandId: 2,
    collectionIds: [2, 3], tagIds: [2, 3], description: "Quần jean co giãn, dáng slim.",
    keywords: "quần jean, denim", isActive: true,
    images: [{ id: 5, imageUrl: img("p4a"), isPrimary: true, sortOrder: 0 }],
    variants: [
      { id: 41, sku: "NL-J004-NV-30", colorId: 4, sizeId: 5, price: 600000, salePrice: 520000, stock: 0 },
      { id: 42, sku: "NL-J004-NV-32", colorId: 4, sizeId: 6, price: 620000, salePrice: null, stock: 25 },
    ],
    sold: 97, createdAt: "2026-04-18",
  },
  {
    id: 5, name: "Áo Sơ Mi Linen", slug: "ao-so-mi-linen", categoryId: 1, brandId: 3,
    collectionIds: [2], tagIds: [1], description: "Sơ mi linen thoáng mát.",
    keywords: "sơ mi, linen", isActive: true,
    images: [{ id: 6, imageUrl: img("p5a"), isPrimary: true, sortOrder: 0 }],
    variants: [{ id: 51, sku: "KS-S005-BE-M", colorId: 5, sizeId: 2, price: 390000, salePrice: null, stock: 8 }],
    sold: 63, createdAt: "2026-05-05",
  },
  {
    id: 6, name: "Mũ Lưỡi Trai Wolf", slug: "mu-luoi-trai-wolf", categoryId: 6, brandId: 1,
    collectionIds: [3], tagIds: [4], description: "Mũ cotton thêu logo sói.",
    keywords: "mũ, nón, phụ kiện", isActive: true,
    images: [{ id: 7, imageUrl: img("p6a"), isPrimary: true, sortOrder: 0 }],
    variants: [{ id: 61, sku: "WC-C006-BK-OS", colorId: 1, sizeId: null, price: 150000, salePrice: null, stock: 120 }],
    sold: 180, createdAt: "2026-05-22",
  },
];

export const permissions: Permission[] = [
  { id: 1, name: "Xem danh sách sản phẩm", apiPath: "/api/v1/products", method: "GET", module: "PRODUCT" },
  { id: 2, name: "Tạo sản phẩm", apiPath: "/api/v1/products", method: "POST", module: "PRODUCT" },
  { id: 3, name: "Sửa sản phẩm", apiPath: "/api/v1/products/:id", method: "PUT", module: "PRODUCT" },
  { id: 4, name: "Xóa sản phẩm", apiPath: "/api/v1/products/:id", method: "DELETE", module: "PRODUCT" },
  { id: 5, name: "Xem đơn hàng", apiPath: "/api/v1/orders", method: "GET", module: "ORDER" },
  { id: 6, name: "Cập nhật trạng thái đơn", apiPath: "/api/v1/orders/:id/status", method: "PUT", module: "ORDER" },
  { id: 7, name: "Cập nhật vận chuyển", apiPath: "/api/v1/orders/:id/deliveries", method: "PUT", module: "ORDER" },
  { id: 8, name: "Xem người dùng", apiPath: "/api/v1/users", method: "GET", module: "USER" },
  { id: 9, name: "Tạo người dùng", apiPath: "/api/v1/users", method: "POST", module: "USER" },
  { id: 10, name: "Xóa người dùng", apiPath: "/api/v1/users/:id", method: "DELETE", module: "USER" },
  { id: 11, name: "Điều chỉnh tồn kho", apiPath: "/api/v1/inventory/adjust", method: "POST", module: "INVENTORY" },
  { id: 12, name: "Lịch sử kho", apiPath: "/api/v1/inventory/transactions", method: "GET", module: "INVENTORY" },
];

export const roles: Role[] = [
  { id: 1, name: "ROLE_ADMIN", description: "Toàn quyền hệ thống", isActive: true, permissionIds: permissions.map((p) => p.id), createdAt: "2026-01-01" },
  { id: 2, name: "ROLE_STAFF", description: "Nhân viên xử lý đơn & kho", isActive: true, permissionIds: [1, 5, 6, 7, 11, 12], createdAt: "2026-01-15" },
  { id: 3, name: "ROLE_USER", description: "Khách hàng", isActive: true, permissionIds: [1, 5], createdAt: "2026-01-01" },
];

export const users: User[] = [
  { id: 1, name: "Nguyễn Quản Trị", email: "admin@wolfcalie.vn", emailVerified: true, phone: "0901234567", phoneVerified: true, gender: "MALE", birthday: "1994-06-12", avatar: img("u1"), roleIds: [1], status: "ACTIVE", lastLogin: "2026-08-10T08:15:00", createdAt: "2026-01-01" },
  { id: 2, name: "Trần Thị Bích", email: "bich.tran@gmail.com", emailVerified: true, phone: "0912345678", phoneVerified: false, gender: "FEMALE", birthday: "1998-02-20", avatar: img("u2"), roleIds: [3], status: "ACTIVE", lastLogin: "2026-08-09T20:02:00", createdAt: "2026-02-11" },
  { id: 3, name: "Lê Văn Cường", email: "cuong.le@gmail.com", emailVerified: false, phone: "0987654321", phoneVerified: true, gender: "MALE", birthday: null, avatar: null, roleIds: [2], status: "INACTIVE", lastLogin: "2026-07-30T11:41:00", createdAt: "2026-03-04" },
  { id: 4, name: "Phạm Thu Hà", email: "ha.pham@gmail.com", emailVerified: true, phone: "0977111222", phoneVerified: true, gender: "FEMALE", birthday: "2000-11-03", avatar: img("u4"), roleIds: [3], status: "BANNED", lastLogin: "2026-06-18T09:10:00", createdAt: "2026-04-19" },
  { id: 5, name: "Đỗ Minh Khoa", email: "khoa.do@gmail.com", emailVerified: true, phone: "0933444555", phoneVerified: false, gender: "OTHER", birthday: "1996-09-09", avatar: img("u5"), roleIds: [2, 3], status: "ACTIVE", lastLogin: "2026-08-10T07:00:00", createdAt: "2026-08-01" },
];

function mkOrder(
  id: number,
  status: OrderStatus,
  receiverName: string,
  method: PaymentMethod,
  payStatus: PaymentStatus,
  createdAt: string,
  items: OrderItem[],
  extra?: Partial<Order>,
): Order {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shippingFee = 30000;
  const totalAmount = subtotal + shippingFee;
  return {
    id,
    receiverName,
    receiverPhone: "09" + String(10000000 + id * 137),
    province: "TP. Hồ Chí Minh",
    district: "Quận 1",
    ward: "Phường Bến Nghé",
    streetAddress: `${id} Lê Lợi`,
    estimatedDelivery: "2026-08-15",
    note: "",
    cancelReason: status === "CANCELLED" ? "Khách đổi ý" : null,
    status,
    subtotal,
    discountAmount: 0,
    shippingFee,
    totalAmount,
    createdAt,
    payment: {
      method,
      status: payStatus,
      amount: totalAmount,
      transactionId: payStatus === "COMPLETED" ? `TXN${id}00${id}` : null,
      paidAt: payStatus === "COMPLETED" ? createdAt : null,
      refundAmount: null,
      refundReason: null,
    },
    delivery: {
      provider: "GHTK",
      shippingMethod: "Tiêu chuẩn",
      trackingCode: status === "PENDING" ? null : `GH${100000 + id}`,
      status:
        status === "DELIVERED" ? "DELIVERED" : status === "SHIPPED" ? "IN_TRANSIT" : status === "RETURNED" ? "RETURNED" : "PREPARING",
      actualShippingFee: 30000,
      shippedAt: status === "SHIPPED" || status === "DELIVERED" ? "2026-08-11T08:00:00" : null,
      deliveredAt: status === "DELIVERED" ? "2026-08-13T14:20:00" : null,
      returnedAt: status === "RETURNED" ? "2026-08-14T10:00:00" : null,
    },
    history: [
      { at: createdAt, label: "Đơn hàng được tạo", status: "PENDING" },
      ...(status !== "PENDING"
        ? [{ at: "2026-08-10T10:30:00", label: "Admin xác nhận đơn", status: "PROCESSING" as OrderStatus }]
        : []),
      ...(status === "SHIPPED" || status === "DELIVERED" || status === "RETURNED"
        ? [{ at: "2026-08-11T08:00:00", label: "Đã giao cho đơn vị vận chuyển", status: "SHIPPED" as OrderStatus }]
        : []),
      ...(status === "DELIVERED" || status === "RETURNED"
        ? [{ at: "2026-08-13T14:20:00", label: "Giao hàng thành công", status: "DELIVERED" as OrderStatus }]
        : []),
      ...(status === "CANCELLED" ? [{ at: "2026-08-10T12:00:00", label: "Đơn hàng bị hủy", status: "CANCELLED" as OrderStatus }] : []),
      ...(status === "RETURNED" ? [{ at: "2026-08-14T10:00:00", label: "Khách hoàn trả", status: "RETURNED" as OrderStatus }] : []),
    ],
    items,
    ...extra,
  };
}

const itemA: OrderItem = { productId: 1, productName: "Áo Polo Wolf Signature", variantName: "Đen / L", sku: "WC-P001-BK-L", image: img("p1a"), price: 300000, quantity: 2 };
const itemB: OrderItem = { productId: 4, productName: "Quần Jean Slim Fit", variantName: "Xanh navy / 32", sku: "NL-J004-NV-32", image: img("p4a"), price: 620000, quantity: 1 };
const itemC: OrderItem = { productId: 2, productName: "Áo Thun Basic Cotton", variantName: "Đen / M", sku: "WC-T002-BK-M", image: img("p2a"), price: 180000, quantity: 3 };
const itemD: OrderItem = { productId: 6, productName: "Mũ Lưỡi Trai Wolf", variantName: "Đen", sku: "WC-C006-BK-OS", image: img("p6a"), price: 150000, quantity: 1 };

export const orders: Order[] = [
  mkOrder(1024, "PENDING", "Nguyễn Văn A", "COD", "PENDING", "2026-08-10T09:00:00", [itemA, itemB]),
  mkOrder(1023, "DELIVERED", "Trần Thị Bích", "VNPAY", "COMPLETED", "2026-08-08T15:20:00", [itemC]),
  mkOrder(1022, "SHIPPED", "Lê Văn Cường", "MOMO", "COMPLETED", "2026-08-07T10:05:00", [itemA, itemD]),
  mkOrder(1021, "PROCESSING", "Phạm Thu Hà", "COD", "PENDING", "2026-08-06T18:45:00", [itemB]),
  mkOrder(1020, "CANCELLED", "Đỗ Minh Khoa", "CREDIT_CARD", "REFUNDED", "2026-08-05T11:30:00", [itemC, itemD]),
  mkOrder(1019, "RETURNED", "Vũ Hoàng Nam", "VNPAY", "REFUNDED", "2026-08-03T08:10:00", [itemA]),
  mkOrder(1018, "DELIVERED", "Bùi Ngọc Lan", "COD", "COMPLETED", "2026-08-02T13:00:00", [itemD]),
  mkOrder(1017, "DELIVERED", "Hoàng Gia Bảo", "VNPAY", "COMPLETED", "2026-07-30T09:25:00", [itemB, itemC]),
  mkOrder(1016, "PENDING", "Ngô Thanh Tùng", "COD", "PENDING", "2026-07-29T16:40:00", [itemA]),
  mkOrder(1015, "PROCESSING", "Đinh Khánh Linh", "MOMO", "COMPLETED", "2026-07-28T12:12:00", [itemC]),
  mkOrder(1014, "DELIVERED", "Trịnh Anh Tuấn", "COD", "COMPLETED", "2026-07-25T10:00:00", [itemD, itemB]),
  mkOrder(1013, "SHIPPED", "Lý Mai Anh", "VNPAY", "COMPLETED", "2026-07-22T17:35:00", [itemA, itemC]),
];

export const inventoryTransactions: InventoryTx[] = [
  { id: 501, createdAt: "2026-08-10T09:05:00", sku: "WC-P001-BK-L", productName: "Áo Polo Wolf Signature", type: "ORDER", quantity: -2, referenceType: "Đơn hàng", referenceId: 1024, createdBy: "Hệ thống" },
  { id: 500, createdAt: "2026-08-09T14:00:00", sku: "WC-T002-NV-L", productName: "Áo Thun Basic Cotton", type: "IMPORT", quantity: 50, referenceType: "Phiếu nhập", referenceId: 22, createdBy: "Nguyễn Quản Trị" },
  { id: 499, createdAt: "2026-08-08T10:30:00", sku: "NL-J004-NV-30", productName: "Quần Jean Slim Fit", type: "ADJUSTMENT", quantity: -3, referenceType: null, referenceId: null, createdBy: "Lê Văn Cường" },
  { id: 498, createdAt: "2026-08-07T08:50:00", sku: "WC-C006-BK-OS", productName: "Mũ Lưỡi Trai Wolf", type: "RETURN", quantity: 1, referenceType: "Đơn hàng", referenceId: 1019, createdBy: "Hệ thống" },
  { id: 497, createdAt: "2026-08-05T16:10:00", sku: "KS-S005-BE-M", productName: "Áo Sơ Mi Linen", type: "IMPORT", quantity: 20, referenceType: "Phiếu nhập", referenceId: 21, createdBy: "Nguyễn Quản Trị" },
  { id: 496, createdAt: "2026-08-03T09:00:00", sku: "WC-P001-WH-M", productName: "Áo Polo Wolf Signature", type: "ORDER", quantity: -5, referenceType: "Đơn hàng", referenceId: 1017, createdBy: "Hệ thống" },
];

export const revenueSeries = {
  "7d": [
    { label: "04/08", value: 12400000 },
    { label: "05/08", value: 9800000 },
    { label: "06/08", value: 15200000 },
    { label: "07/08", value: 11100000 },
    { label: "08/08", value: 18300000 },
    { label: "09/08", value: 21000000 },
    { label: "10/08", value: 16750000 },
  ],
  "30d": Array.from({ length: 30 }, (_, i) => ({
    label: `${String(i + 1).padStart(2, "0")}/07`,
    value: 6000000 + Math.round(Math.abs(Math.sin(i * 1.7)) * 14000000),
  })),
  "12m": [
    { label: "T9/25", value: 180000000 },
    { label: "T10/25", value: 210000000 },
    { label: "T11/25", value: 265000000 },
    { label: "T12/25", value: 320000000 },
    { label: "T1/26", value: 298000000 },
    { label: "T2/26", value: 240000000 },
    { label: "T3/26", value: 275000000 },
    { label: "T4/26", value: 310000000 },
    { label: "T5/26", value: 288000000 },
    { label: "T6/26", value: 335000000 },
    { label: "T7/26", value: 362000000 },
    { label: "T8/26", value: 190000000 },
  ],
};

/* ---------- helpers ---------- */

export const colorById = (id: number | null) => colors.find((c) => c.id === id) ?? null;
export const sizeById = (id: number | null) => sizes.find((s) => s.id === id) ?? null;
export const categoryById = (id: number | null) => categories.find((c) => c.id === id) ?? null;
export const brandById = (id: number | null) => brands.find((b) => b.id === id) ?? null;
export const productById = (id: number) => products.find((p) => p.id === id) ?? null;
export const orderById = (id: number) => orders.find((o) => o.id === id) ?? null;

export const productStock = (p: Product) => p.variants.reduce((s, v) => s + v.stock, 0);

export const productPriceLabel = (p: Product) => {
  const prices = p.variants.map((v) => v.salePrice ?? v.price);
  if (prices.length === 0) return "—";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return { min, max };
};

export const primaryImage = (p: Product) =>
  p.images.find((i) => i.isPrimary)?.imageUrl ?? p.images[0]?.imageUrl ?? null;

export type InventoryRow = {
  variantId: number;
  sku: string;
  productName: string;
  colorName: string;
  hexCode: string | null;
  sizeName: string;
  stock: number;
  price: number;
  salePrice: number | null;
};

export const inventoryRows: InventoryRow[] = products.flatMap((p) =>
  p.variants.map((v) => ({
    variantId: v.id,
    sku: v.sku,
    productName: p.name,
    colorName: colorById(v.colorId)?.name ?? "—",
    hexCode: colorById(v.colorId)?.hexCode ?? null,
    sizeName: sizeById(v.sizeId)?.name ?? "—",
    stock: v.stock,
    price: v.price,
    salePrice: v.salePrice,
  })),
);

export const pendingOrderCount = orders.filter((o) => o.status === "PENDING").length;

export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT";
export type VoucherStatus = "ACTIVE" | "INACTIVE" | "EXPIRED" | "DEPLETED";
export type PromotionStatus = "SCHEDULED" | "ACTIVE" | "ENDED";

export type Voucher = {
  id: number;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderValue: number;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
};

export type Promotion = {
  id: number;
  name: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  status: PromotionStatus;
  productIds: number[];
  createdAt: string;
};

export const vouchers: Voucher[] = [
  { id: 1, code: "WELCOME10", discountType: "PERCENTAGE", discountValue: 10, maxDiscountAmount: 50000, minOrderValue: 200000, usageLimit: 1000, usedCount: 450, startDate: "2026-01-01T00:00:00", endDate: "2026-12-31T23:59:59", isActive: true, createdAt: "2026-01-01" },
  { id: 2, code: "FREESHIP", discountType: "FIXED_AMOUNT", discountValue: 30000, maxDiscountAmount: null, minOrderValue: 500000, usageLimit: 500, usedCount: 500, startDate: "2026-05-01T00:00:00", endDate: "2026-06-30T23:59:59", isActive: false, createdAt: "2026-04-25" },
  { id: 3, code: "SUMMER26", discountType: "PERCENTAGE", discountValue: 15, maxDiscountAmount: 100000, minOrderValue: 1000000, usageLimit: 200, usedCount: 15, startDate: "2026-06-01T00:00:00", endDate: "2026-08-31T23:59:59", isActive: true, createdAt: "2026-05-20" },
];

export const promotions: Promotion[] = [
  { id: 1, name: "Flash Sale 8/8", description: "Siêu sale đồng giá", discountType: "PERCENTAGE", discountValue: 20, startDate: "2026-08-08T00:00:00", endDate: "2026-08-08T23:59:59", status: "ENDED", productIds: [1, 2, 4], createdAt: "2026-08-01" },
  { id: 2, name: "Clearance Sale", description: "Xả hàng tồn kho", discountType: "PERCENTAGE", discountValue: 50, startDate: "2026-08-15T00:00:00", endDate: "2026-08-31T23:59:59", status: "ACTIVE", productIds: [3, 5], createdAt: "2026-08-10" },
  { id: 3, name: "Lễ Quốc Khánh 2/9", description: "Sale lớn mừng lễ", discountType: "FIXED_AMOUNT", discountValue: 100000, startDate: "2026-09-01T00:00:00", endDate: "2026-09-03T23:59:59", status: "SCHEDULED", productIds: [1, 2, 3, 4, 5, 6], createdAt: "2026-08-15" },
];

export type BannerPosition = "HERO" | "POPUP" | "MID_PAGE";
export type PostStatus = "DRAFT" | "PUBLISHED";

export type Banner = {
  id: number;
  title: string;
  imageUrl: string;
  position: BannerPosition;
  linkUrl: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
};

export type Post = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnailUrl: string;
  author: string;
  status: PostStatus;
  createdAt: string;
};

export const banners: Banner[] = [
  { id: 1, title: "Summer Collection 2026", imageUrl: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80", position: "HERO", linkUrl: "/collections/summer-2026", sortOrder: 1, isActive: true, createdAt: "2026-06-01T00:00:00" },
  { id: 2, title: "Clearance Sale up to 50%", imageUrl: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&q=80", position: "HERO", linkUrl: "/collections/clearance", sortOrder: 2, isActive: true, createdAt: "2026-08-01T00:00:00" },
  { id: 3, title: "Newsletter Popup", imageUrl: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=800&q=80", position: "POPUP", linkUrl: "", sortOrder: 1, isActive: false, createdAt: "2026-01-10T00:00:00" },
];

export const posts: Post[] = [
  { id: 1, title: "Xu hướng thời trang Thu Đông 2026", slug: "xu-huong-thoi-trang-thu-dong-2026", excerpt: "Khám phá những phong cách dự kiến sẽ lên ngôi trong dịp thu đông năm nay.", content: "Nội dung bài viết chi tiết ở đây...", thumbnailUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80", author: "Admin", status: "PUBLISHED", createdAt: "2026-08-10T10:00:00" },
  { id: 2, title: "Cách phối đồ với áo thun Oversize", slug: "cach-phoi-do-voi-ao-thun-oversize", excerpt: "5 mẹo nhỏ để diện áo thun oversize cực chất và năng động.", content: "Nội dung bài viết chi tiết ở đây...", thumbnailUrl: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400&q=80", author: "Fashion Editor", status: "PUBLISHED", createdAt: "2026-08-12T14:30:00" },
  { id: 3, title: "Bảo quản áo len đúng cách", slug: "bao-quan-ao-len-dung-cach", excerpt: "Giữ cho chiếc áo len của bạn luôn như mới với các bước đơn giản.", content: "Nội dung bài viết chi tiết ở đây...", thumbnailUrl: "https://images.unsplash.com/photo-1434389678232-0401d4a36fcd?w=400&q=80", author: "Admin", status: "DRAFT", createdAt: "2026-08-15T09:15:00" },
];

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export type Review = {
  id: number;
  productId: number;
  userId: number;
  rating: number; // 1-5
  content: string;
  imageUrls: string[];
  reply: string | null;
  status: ReviewStatus;
  createdAt: string;
};

export const reviews: Review[] = [
  { id: 1, productId: 1, userId: 1, rating: 5, content: "Áo rất đẹp, chất vải mát mẻ, form chuẩn như hình. Sẽ ủng hộ shop thêm nhiều lần nữa!", imageUrls: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80"], reply: "Cảm ơn bạn đã ủng hộ Wolf Calie! Mong bạn sẽ tiếp tục đồng hành cùng shop trong tương lai nhé.", status: "APPROVED", createdAt: "2026-08-10T14:20:00" },
  { id: 2, productId: 2, userId: 2, rating: 4, content: "Hàng giao nhanh, đóng gói cẩn thận. Tuy nhiên màu thực tế hơi nhạt hơn trên ảnh một xíu.", imageUrls: [], reply: null, status: "PENDING", createdAt: "2026-08-15T09:00:00" },
  { id: 3, productId: 3, userId: 3, rating: 1, content: "Áo bị chỉ thừa rất nhiều, giao nhầm size. Đề nghị shop đổi trả.", imageUrls: [], reply: "Dạ shop rất xin lỗi bạn về sự cố này. Bạn vui lòng check tin nhắn để shop hỗ trợ đổi trả ngay lập tức ạ.", status: "REJECTED", createdAt: "2026-08-16T11:45:00" },
  { id: 4, productId: 4, userId: 4, rating: 5, content: "Chất liệu xuất sắc trong tầm giá. Mặc rất thoải mái.", imageUrls: [], reply: null, status: "APPROVED", createdAt: "2026-08-17T08:30:00" },
];

export const generalSettings = {
  storeName: "Wolf Calie",
  slogan: "Nâng tầm phong cách của bạn",
  logoUrl: "https://files.catbox.moe/k3psl6.png",
  faviconUrl: "https://files.catbox.moe/k3psl6.png",
  email: "support@wolfcalie.com",
  phone: "0901234567",
  address: "123 Đường Fashion, Quận 1, TP. HCM",
  facebookUrl: "https://facebook.com/wolfcalie",
  instagramUrl: "https://instagram.com/wolfcalie",
  tiktokUrl: "https://tiktok.com/@wolfcalie",
};

export const shippingSettings = {
  standard: {
    enabled: true,
    fee: 30000,
    freeShippingThreshold: 500000,
  },
  express: {
    enabled: true,
    fee: 50000,
    note: "Chỉ áp dụng nội thành TP.HCM",
  },
};

export const paymentSettings = {
  cod: {
    enabled: true,
    instruction: "Thanh toán bằng tiền mặt khi nhận hàng.",
  },
  bankTransfer: {
    enabled: true,
    bankName: "Vietcombank",
    accountName: "WOLF CALIE COMPANY",
    accountNumber: "0123456789",
  },
  vnpay: {
    enabled: false,
    sandboxMode: true,
    merchantId: "VNPAY_MERCHANT",
    secretKey: "*********************",
  },
  momo: {
    enabled: true,
    sandboxMode: false,
    partnerCode: "MOMO_PARTNER",
    accessKey: "*********************",
    secretKey: "*********************",
  },
};
