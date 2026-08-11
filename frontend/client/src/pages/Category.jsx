import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { assets } from "../assets/image/assets";
import CategorySlide from "../components/CategorySlide";
import { getProductByCategory } from "../services/productApi";
import CardProduct from "../components/CardProduct";
import { Funnel } from "lucide-react";
import { buildQueryString } from "../../utils/queryUtils";

const Category = () => {
    const { slug } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();

    const [filters, setFilters] = useState({
        sort: searchParams.get("sort")?.split(",")[0] || "",
        order: searchParams.get("sort")?.split(",")[1] || "asc",
        minPrice: searchParams.get("minPrice") || "",
        maxPrice: searchParams.get("maxPrice") || "",
        status: searchParams.get("status") || "",
    });

    const [categoryData, setCategoryData] = useState({
        products: [],
        categoryNode: [],
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const params = {};
        if (filters.sort) params.sort = `${filters.sort},${filters.order}`;
        if (filters.minPrice) params.minPrice = filters.minPrice;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;
        if (filters.status) params.status = filters.status;

        setSearchParams(params);
    }, [filters, setSearchParams]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError(null);
                setCategoryData((prev) => ({ ...prev, products: [] }));

                // 1. Fetch category ID and details
                const { fetchAllCategoryAPI } = await import("../services/categoryApi");
                const catsRes = await fetchAllCategoryAPI();
                const allCats = Array.isArray(catsRes) ? catsRes : (catsRes?.data || []);
                const currentCat = allCats.find(c => c.slug === slug);

                if (!currentCat) {
                    setError("Danh mục không tồn tại");
                    setLoading(false);
                    return;
                }

                // Build categoryNode for UI
                const categoryNode = { ...currentCat, children: [] };
                allCats.forEach(c => {
                    if (c.parentId === currentCat.id || c.parentId === currentCat._id) {
                        categoryNode.children.push(c);
                    }
                });

                // 2. Fetch products by category ID
                // Note: The Spring Boot backend currently ignores complex filters but we pass basic page/size
                const res = await getProductByCategory(currentCat.id || currentCat._id, 1, 20);
                const productsArr = res?.result || res?.content || res?.data?.result || res?.data?.content || res?.data || res || [];

                setCategoryData({
                    categoryNode: categoryNode,
                    products: Array.isArray(productsArr) ? productsArr : []
                });
            } catch (err) {
                console.error("Lỗi khi lấy sản phẩm:", err);
                setError("Không thể tải sản phẩm. Vui lòng thử lại sau.");
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [slug, filters]);

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const handleSortPrice = () => {
        setFilters((prev) => ({
            ...prev,
            sort: "price",
            order:
                prev.sort === "price" && prev.order === "asc" ? "desc" : "asc",
        }));
    };

    return (
        <div className="bg-[#FFFFFF]">
            <div className="px-6 py-5 md:px-16 lg:px-36 grid grid-cols-10">
                <div className="col-span-3 flex flex-col items-start justify-center">
                    <h3 className="font-medium text-gray-600 text-[26px]">
                        {categoryData.categoryNode.name || "Danh mục"}
                    </h3>
                </div>
                <div className="col-span-7">
                    <img
                        src={assets.slide_1}
                        alt=""
                        className="w-full h-auto rounded-2xl"
                    />
                </div>
            </div>

            {categoryData.categoryNode?.children?.length > 0 && (
                <div className="px-6 py-5 md:px-16 lg:px-36">
                    <div className="bg-[#F2F2F2] rounded-2xl px-2 py-3">
                        <CategorySlide
                            categoryNode={categoryData.categoryNode.children}
                        />
                    </div>
                </div>
            )}

            <div className="px-6 py-5 md:px-16 lg:px-36">
                <div className="flex justify-between items-center">
                    <div className="flex space-x-4">
                        <button
                            className={`text-[18px] font-light ${
                                filters.sort === "sale_price"
                                    ? "text-[#D0473E]"
                                    : ""
                            }`}
                            onClick={() =>
                                handleFilterChange("sort", "sale_price")
                            }
                        >
                            Ưu đãi
                        </button>
                        <button
                            className={`text-[18px] font-light ${
                                filters.sort === "createdAt"
                                    ? "text-[#D0473E]"
                                    : ""
                            }`}
                            onClick={() =>
                                handleFilterChange("sort", "createdAt")
                            }
                        >
                            Mới nhất
                        </button>
                        <button
                            className={`text-[18px] font-light ${
                                filters.sort === "price" ? "text-[#D0473E]" : ""
                            }`}
                            onClick={handleSortPrice}
                        >
                            Giá{" "}
                            {filters.sort === "price"
                                ? filters.order === "asc"
                                    ? "↑"
                                    : "↓"
                                : ""}
                        </button>
                    </div>
                    <button className="flex items-center gap-2 rounded-2xl bg-gray-200 py-1 px-3">
                        <Funnel />
                        <span className="text-[18px] font-light">Lọc</span>
                    </button>
                </div>

                <div className="mt-4 flex space-x-4">
                    <input
                        type="number"
                        placeholder="Giá tối thiểu"
                        value={filters.minPrice}
                        onChange={(e) =>
                            handleFilterChange("minPrice", e.target.value)
                        }
                        className="border rounded px-2 py-1"
                    />
                    <input
                        type="number"
                        placeholder="Giá tối đa"
                        value={filters.maxPrice}
                        onChange={(e) =>
                            handleFilterChange("maxPrice", e.target.value)
                        }
                        className="border rounded px-2 py-1"
                    />
                    <select
                        value={filters.status}
                        onChange={(e) =>
                            handleFilterChange("status", e.target.value)
                        }
                        className="border rounded px-2 py-1"
                    >
                        <option value="">Tất cả trạng thái</option>
                        <option value="active">Kích hoạt</option>
                        <option value="inactive">Không kích hoạt</option>
                    </select>
                </div>
            </div>

            <div className="px-6 py-5 md:px-16 lg:px-36">
                {loading ? (
                    <p className="text-center text-gray-500">
                        Đang tải sản phẩm...
                    </p>
                ) : error ? (
                    <p className="text-center text-red-500">{error}</p>
                ) : categoryData.products?.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
                        {categoryData.products.map((product) => (
                            <CardProduct key={product._id} product={product} />
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-gray-500">
                        Không có sản phẩm nào
                    </p>
                )}
            </div>
        </div>
    );
};

export default Category;
