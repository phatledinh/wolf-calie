import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { Swiper, SwiperSlide } from "swiper/react";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
// import required modules
import { Pagination } from "swiper/modules";

import { useMediaQuery } from "react-responsive";

import { assets } from "../assets/image/assets";
import { Check, Gift, Grid2x2, ShoppingCart } from "lucide-react";
import ScrollbarSlide from "../components/ScrollbarSlide";
import SizeModel from "../components/Modal/SizeModel";
import AddToCartModal from "../components/Modal/AddToCartModal";
import cartApi from "../services/cartApi";

import { getProductBySlug, getRelatedProduct } from "../services/productApi";
import { getImageUrl } from "../../utils/image";
const DetailProduct = () => {
    const { slug } = useParams();
    const [product, setProduct] = useState({});
    const [relatedProducts, setRelatedProducts] = useState([]);
    const { name, brand, variants = [] } = product;
    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [selectedImage, setSelectedImage] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [active, setActive] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [isAddToCartModalOpen, setIsAddToCartModalOpen] = useState(false);
    const isLargeScreen = useMediaQuery({ minWidth: 1024 });
    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await getProductBySlug(slug);
                setProduct(data);

                if (data.variants?.length > 0) {
                    const firstVariant = data.variants[0];
                    if (firstVariant.colorId) {
                        setSelectedColor(firstVariant.colorId.name);
                    }
                    if (firstVariant.sizeId) {
                        setSelectedSize(firstVariant.sizeId.name);
                    } else if (firstVariant.sizes?.length > 0) {
                        setSelectedSize(firstVariant.sizes[0].name);
                    }
                }

                if (data.categoryId) {
                    console.log("data.categoryId ", data.categoryId);
                    const relatedData = await getRelatedProduct(
                        data.categoryId
                    );
                    console.log("relatedData ", relatedData);
                    const relatedArray = relatedData.result || relatedData.data || (Array.isArray(relatedData) ? relatedData : []);
                    const filteredRelated = relatedArray.filter(
                        (item) => (item._id || item.id) !== (data._id || data.id)
                    );
                    console.log("filteredRelated ", filteredRelated);
                    setRelatedProducts(filteredRelated);
                }
            } catch (error) {
                console.error("Error fetching product:", error);
            }
        };
        fetchData();
    }, [slug]);

    const formatPrice = (value) =>
        new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(value);

    const handleQuantityChange = (e) => {
        const value = e.target.value;
        if (
            value === "" ||
            (/^\d+$/.test(value) &&
                parseInt(value) >= 1 &&
                parseInt(value) <= 10)
        ) {
            setQuantity(value === "" ? 1 : parseInt(value));
        }
    };

    const selectedVariant = variants.find(
        (variant) => variant.colorId && variant.colorId.name === selectedColor
    );
    const images = selectedVariant?.images || [];

    const uniqueColorVariants = Object.values(
        (variants || []).reduce((acc, v) => {
            if (v.colorId) {
                if (!acc[v.colorId.name] || (v.images?.length > 0 && (!acc[v.colorId.name].images || acc[v.colorId.name].images.length === 0))) {
                    acc[v.colorId.name] = v;
                }
            }
            return acc;
        }, {})
    );

    const availableSizes = variants
        .filter((variant) => variant.colorId && variant.colorId.name === selectedColor && variant.sizeId)
        .map((variant) => variant.sizeId);
    
    // Fallback for old nested structure
    const oldSizes = selectedVariant?.sizes || [];
    
    const uniqueSizes = availableSizes.length > 0 
        ? Array.from(new Map(availableSizes.map(item => [item._id || item.id, item])).values())
        : oldSizes;

    const activeVariant = variants.find(
        (v) => v.colorId?.name === selectedColor && (v.sizeId?.name === selectedSize || v.sizes?.find(s => s.name === selectedSize))
    ) || selectedVariant || variants[0] || {};

    const displayPrice = activeVariant.price || product.price || 0;
    const displaySalePrice = activeVariant.salePrice || activeVariant.sale_price || product.sale_price || product.salePrice;

    const handleAddToCart = async () => {
        if (!selectedColor || !selectedSize) {
            alert("Vui lòng chọn màu sắc và kích thước");
            return;
        }
        if (quantity < 1) {
            alert("Vui lòng chọn số lượng ít nhất là 1");
            return;
        }

        const variant = variants.find(
            (v) => v.colorId?.name === selectedColor && (v.sizeId?.name === selectedSize || v.sizes?.find(s => s.name === selectedSize))
        );

        if (!variant) {
            alert("Sản phẩm với phân loại này không tồn tại.");
            return;
        }

        try {
            await cartApi.addToCart({
                variantId: variant._id || variant.id,
                quantity: quantity
            });
            setIsAddToCartModalOpen(true);
        } catch (error) {
            console.error("Lỗi khi thêm vào giỏ hàng:", error);
            const errorMessage = error.message || error.response?.data?.message || "Có lỗi xảy ra khi thêm vào giỏ hàng";
            alert(errorMessage);
        }
    };

    return (
        <div>
            <Tooltip id="color-tooltip" />
            <Tooltip id="size-tooltip" />
            <div className="container">
                <div className="bg-gray-300 w-full h-[1px]"></div>
                <ul className="py-[10px] px-[16px] items-center md:px-16 lg:px-36">
                    <li className="inline text-[18px] text-green-600 after:p-[8px] after:content-['/\00a0'] after:text-gray-500">
                        <Link to="/">Trang chủ</Link>
                    </li>
                    <li className="inline text-[18px] text-green-600 after:p-[8px] after:content-['/\00a0'] after:text-gray-500">
                        <Link to="/">Wolf Calie Infinite</Link>
                    </li>
                    <li className="inline text-[18px]">{name}</li>
                </ul>
                <div className="bg-gray-300 w-full h-[1px]"></div>
            </div>
            <div className="px-6 py-5 md:px-16 lg:px-36">
                <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-1 order-1 max-lg:col-span-12 max-lg:order-2">
                        <Swiper
                            slidesPerView={5}
                            spaceBetween={10}
                            pagination={{ clickable: true }}
                            direction={
                                isLargeScreen ? "vertical" : "horizontal"
                            }
                            className="mySwiper h-[700px] max-xl:h-[400px] max-lg:h-[150px] max-md:h-[100px]"
                        >
                            {images.map((image, index) => (
                                <SwiperSlide key={index}>
                                    <img
                                        src={getImageUrl(image)}
                                        alt="Product Detail"
                                        className="rounded-[10px]"
                                        onClick={() => setSelectedImage(image)}
                                    />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                    <div className="col-span-5 order-2 max-lg:col-span-12 max-lg:order-1">
                        <img
                            src={getImageUrl(selectedImage || images[0])}
                            alt="Product Detail"
                            className="w-full h-auto rounded-2xl"
                        />
                    </div>
                    <div className="col-span-6 order-3 max-lg:col-span-12 min-lg:ml-10">
                        <h1 className="text-[30px] font-medium mb-1 text-gray-700">
                            {name}
                        </h1>
                        <span>
                            Mã:{" "}
                            <i className="text-gray-400 ml-2">Đang cập nhật</i>
                        </span>
                        <div>
                            <span>Thương hiệu:</span>
                            <span className="text-[#15B098] ml-2 hover:text-red-600">
                                {brand}
                            </span>
                        </div>
                        <div>
                            <span>Tình trạng:</span>
                            <button className="bg-green-600 text-white rounded-2xl px-2 ml-2 text-[14px]">
                                Còn hàng
                            </button>
                        </div>
                        <div className="mt-4">
                            <span className="text-[30px] font-medium text-red-700">
                                {formatPrice(displayPrice)}
                            </span>
                            {displaySalePrice && (
                                <span className="text-[16px] text-gray-400 line-through ml-3">
                                    {formatPrice(displaySalePrice)}
                                </span>
                            )}
                        </div>
                        {displaySalePrice && (
                            <div>
                                <span className="text-gray-400">
                                    Tiết kiệm:
                                </span>
                                <span className="text-[#15B098] ml-1">
                                    {formatPrice(displayPrice - displaySalePrice)}
                                </span>
                                <span className="text-gray-400 ml-1">
                                    so với giá thị trường
                                </span>
                            </div>
                        )}
                        <div className="relative">
                            <div className="bg-[#FFEAED] border border-red-500 rounded-2xl px-4 py-2 mt-8">
                                <ul>
                                    <li className="flex items-center gap-2 mt-4">
                                        <Check />
                                        <span>
                                            <strong>Giảm 10%</strong> cho đơn
                                            hàng từ 3 sản phẩm trở lên.
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-2 mt-4">
                                        <Check />
                                        <span>
                                            <strong className="mr-1">
                                                Miễn phí giao hàng
                                            </strong>
                                            toàn quốc cho đơn hàng trên 500.000
                                            VNĐ.
                                        </span>
                                    </li>
                                    <li className="flex items-center gap-2 mt-4">
                                        <Check />
                                        <span>
                                            Tặng ngay
                                            <strong className="mx-1">
                                                voucher 50.000 VNĐ
                                            </strong>
                                            cho khách hàng mới.
                                        </span>
                                    </li>
                                </ul>
                            </div>
                            <div className="absolute top-[-17px] left-8 flex items-center gap-1 justify-center bg-[#F85A40] text-white rounded-[8px] px-4 py-2">
                                <Gift />
                                <span>Khuyến mãi đặc biệt</span>
                            </div>
                            <div className="mt-3">
                                <span>Màu sắc:</span>
                                <span className="text-gray-400 ml-2">
                                    {selectedColor || "Chọn màu sắc"}
                                </span>
                            </div>
                            <div className="mt-2">
                                {uniqueColorVariants.map((item) => (
                                    <button
                                        key={item.colorId._id || item.colorId.id}
                                        data-tooltip-id="color-tooltip"
                                        data-tooltip-content={item.colorId.name}
                                        onClick={() =>
                                            setSelectedColor(item.colorId.name)
                                        }
                                        className={`w-[60px] h-[40px] border-2 ${
                                            selectedColor === item.colorId.name
                                                ? "border-red-700"
                                                : "border-gray-300"
                                        } mr-2`}
                                        style={{
                                            backgroundColor: item.colorId.hex,
                                        }}
                                    />
                                ))}
                            </div>
                            <div className="mt-3 flex items-center justify-between">
                                <div>
                                    <span>Size:</span>
                                    <span className="text-gray-400 ml-2">
                                        {selectedSize || "Chọn size"}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 cursor-pointer text-blue-500 hover:text-red-600">
                                    <Grid2x2 />
                                    <span onClick={() => setIsOpen(true)}>
                                        Gợi ý tìm size
                                    </span>
                                </div>
                            </div>
                            <div className="mt-2">
                                {uniqueSizes.map((size) => (
                                    <button
                                        key={size._id || size.id}
                                        data-tooltip-id="size-tooltip"
                                        data-tooltip-content={size.name}
                                        onClick={() =>
                                            setSelectedSize(size.name)
                                        }
                                        className={`w-[60px] h-[40px] border-2 ${
                                            selectedSize === size.name
                                                ? "border-red-700"
                                                : "border-gray-300"
                                        } mr-2 text-center`}
                                    >
                                        {size.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="mt-4">
                            <span>Số lượng:</span>
                            <button
                                className="rounded-l-2xl bg-blue-200 text-[#00A98F] px-4 py-2 text-center ml-3"
                                onClick={() =>
                                    setQuantity(quantity > 1 ? quantity - 1 : 1)
                                }
                            >
                                -
                            </button>
                            <input
                                type="text"
                                className="bg-[#F8FAFC] w-[80px] h-[40px] text-center ml-1"
                                value={quantity}
                                onChange={handleQuantityChange}
                            />
                            <button
                                className="rounded-r-2xl bg-blue-200 text-[#00A98F] px-4 py-2 text-center"
                                onClick={() =>
                                    setQuantity(
                                        quantity < 10 ? quantity + 1 : quantity
                                    )
                                }
                            >
                                +
                            </button>
                        </div>
                        <div className="mt-4 flex flex-row max-md:flex-col gap-2 justify-between items-stretch">
                            <button className="bg-[#00A98F] text-white rounded-2xl px-10 py-2 flex flex-col items-center justify-center">
                                <span className="font-medium text-[20px]">
                                    Mua ngay
                                </span>
                                <span className="text-[14px]">
                                    (Giao tận nơi hoặc nhận tại cửa hàng)
                                </span>
                            </button>
                            <button 
                                onClick={handleAddToCart}
                                className="bg-red-600 text-white rounded-2xl px-6 flex items-center justify-center gap-2 max-md: py-4"
                            >
                                <ShoppingCart />
                                <span className="font-medium text-[18px]">
                                    Thêm vào giỏ
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="px-6 py-5 md:px-16 lg:px-36">
                <h4 className="font-medium text-2xl">WOLF CALIE cam kết</h4>
                <div className="grid grid-cols-4 max-md:grid-cols-2 gap-2 mt-3">
                    <div className="flex items-center rounded-2xl border-1 border-gray-400 p-2">
                        <img
                            src={assets.commit_1}
                            alt=""
                            className="w-[64px] h-[64px] max-md:w-[50px] max-md:h-[50px] bg-gray-100 rounded-2xl"
                        />
                        <span className="text-[16px] max-md:text-[12px] max-lg:text-[14px] ml-2">
                            Cam kết sản phẩm đúng mô tả, chất liệu cao cấp.
                        </span>
                    </div>
                    <div className="flex items-center rounded-2xl border-1 border-gray-400 p-2">
                        <img
                            src={assets.commit_2}
                            alt=""
                            className="w-[64px] h-[64px] max-md:w-[50px] max-md:h-[50px] bg-gray-100 rounded-2xl"
                        />
                        <span className="text-[16px] max-md:text-[12px] max-lg:text-[14px] ml-2">
                            Giao trong 3-5 ngày và freeship đơn từ 498k
                        </span>
                    </div>
                    <div className="flex items-center rounded-2xl border-1 border-gray-400 p-2">
                        <img
                            src={assets.commit_3}
                            alt=""
                            className="w-[64px] h-[64px] max-md:w-[50px] max-md:h-[50px] bg-gray-100 rounded-2xl"
                        />
                        <span className="text-[16px] max-md:text-[12px] max-lg:text-[14px] ml-2">
                            Hỗ trợ đổi trả trong 7 ngày nếu sản phẩm lỗi.
                        </span>
                    </div>
                    <div className="flex items-center rounded-2xl border-1 border-gray-400 p-2">
                        <img
                            src={assets.commit_4}
                            alt=""
                            className="w-[64px] h-[64px] max-md:w-[50px] max-md:h-[50px] bg-gray-100 rounded-2xl"
                        />
                        <span className="text-[16px] max-md:text-[12px] max-lg:text-[14px] ml-2">
                            Đội ngũ tư vấn tận tâm, giải đáp nhanh chóng
                        </span>
                    </div>
                </div>
                <div className="w-full border-b-1 flex items-center justify-center border-gray-300">
                    {[
                        "Thông tin sản phẩm",
                        "Bảo quản",
                        "Giao hàng & Đổi trả",
                    ].map((title, index) => (
                        <button
                            key={index}
                            onClick={() => setActive(index)}
                            className={`px-6 py-3 text-[18px] max-md:text-[14px] font-medium ${
                                active === index
                                    ? "border-b-4 border-[#00A98F] text-[#00A98F]"
                                    : "text-gray-500"
                            }`}
                        >
                            {title}
                        </button>
                    ))}
                </div>
                <div className="mt-6">
                    {active === 0 && (
                        <span className="text-[16px] text-gray-600">
                            {product.description?.[0] ||
                                "No description available."}
                        </span>
                    )}
                    {active === 1 && (
                        <ul className="list-disc pl-6 text-[16px] text-gray-600">
                            <li>Giặt bằng nước ở nhiệt độ 30℃</li>
                            <li>Phơi ở nơi nắng nhẹ, thoáng gió</li>
                            <li>Không giặt chung với sản phẩm khác màu</li>
                            <li>Tránh giặt với các chất giặt tẩy mạnh</li>
                            <li>Không phơi trực tiếp dưới ánh nắng mặt trời</li>
                            <li>
                                Lựa chọn chế độ giặt phù hợp theo như trên tag
                                sản phẩm
                            </li>
                        </ul>
                    )}
                    {active === 2 && (
                        <div className="text-gray-600">
                            <span className="text-[16px] block">
                                Áp dụng cho toàn bộ sản phẩm quần áo nguyên giá
                                của <strong>Wolf Calie</strong>
                            </span>
                            <span className="block text-[16px]">
                                <strong className="mr-1">
                                    Đối tượng khách hàng:
                                </strong>
                                Tất cả khách hàng sử dụng dịch vụ tại
                                <strong className="ml-1">Wolf Calie</strong>
                            </span>
                            <span className="block text-[16px]">
                                <strong>Thời gian đổi/ trả hàng:</strong>
                            </span>
                            <ul className="list-disc pl-6 text-[16px] py-2">
                                <li>
                                    <strong className="mr-1">Đổi hàng:</strong>
                                    Trong vòng
                                    <strong className="ml-1 mr-1">
                                        30 ngày
                                    </strong>
                                    kể từ ngày khách hàng nhận được sản phẩm.
                                </li>
                                <li>
                                    <strong className="ml-1">Trả hàng:</strong>
                                    Trong vòng
                                    <strong className="ml-1 mr-1">
                                        30 ngày
                                    </strong>
                                    kể từ ngày khách hàng nhận được sản phẩm.
                                </li>
                            </ul>
                            <span className="block text-[16px]">
                                <i>
                                    Lưu ý: Không áp dụng cho các sản phẩm giảm
                                    giá từ 30% trở lên và các sản phẩm mua trực
                                    tiếp tại hệ thống cửa hàng của Wolf Calie.
                                </i>
                            </span>
                            <span className="block text-[16px]">
                                <u className="mr-1">Ghi chú:</u> Thời hạn
                                đổi/trả hàng được tính từ ngày khách hàng nhận
                                hàng cho đến ngày khách hàng gửi hàng đổi/trả
                                cho đơn vị vận chuyển.
                            </span>
                        </div>
                    )}
                </div>
            </div>
            <div className="px-6 py-5 md:px-16 lg:px-36 mb-6">
                <h3 className="text-3xl font-medium">Cùng danh mục</h3>
                <ScrollbarSlide
                    item={isLargeScreen ? 5 : 2}
                    total={6}
                    type={false}
                    products={relatedProducts}
                />
            </div>
            {isOpen && <SizeModel onClose={() => setIsOpen(false)} />}
            <AddToCartModal 
                isOpen={isAddToCartModalOpen} 
                onClose={() => setIsAddToCartModalOpen(false)} 
                relatedProducts={relatedProducts} 
            />
        </div>
    );
};

export default DetailProduct;
