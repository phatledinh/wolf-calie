import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { X, Trash2 } from "lucide-react";
import cartApi from "../../services/cartApi";
import CardProduct from "../CardProduct";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { getImageUrl } from "../../../utils/image";

const AddToCartModal = ({ isOpen, onClose, relatedProducts }) => {
    const navigate = useNavigate();
    const [cartData, setCartData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const res = await cartApi.getCart();
            if (res) {
                // If interceptor unwraps it, res is the cart data directly.
                // Fallback to res.data just in case.
                setCartData(res.data !== undefined ? res.data : res);
            }
        } catch (error) {
            console.error("Lỗi khi lấy giỏ hàng:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchCart();
        }
    }, [isOpen]);

    const handleRemoveItem = async (itemId) => {
        try {
            await cartApi.removeCartItem(itemId);
            fetchCart();
        } catch (error) {
            console.error("Lỗi xóa sản phẩm:", error);
        }
    };

    const handleUpdateQuantity = async (itemId, newQuantity, selected) => {
        if (newQuantity < 1) return;
        try {
            await cartApi.updateCartItem(itemId, { quantity: newQuantity, selected });
            fetchCart();
        } catch (error) {
            console.error("Lỗi cập nhật số lượng:", error);
        }
    };

    if (!isOpen) return null;

    const items = cartData?.items || [];
    
    // Tổng tiền của tất cả các sản phẩm trong giỏ hàng (trong Mini Cart thường tính tổng tất cả)
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const freeShippingThreshold = 1000000;
    const remainingForFreeShipping = Math.max(0, freeShippingThreshold - totalAmount);
    const progressPercentage = Math.min(100, (totalAmount / freeShippingThreshold) * 100);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    return (
        <div className="fixed inset-0 z-50 flex bg-black/40">
            {/* Vùng ngoài để đóng modal khi click */}
            <div className="flex-1" onClick={onClose}></div>

            {/* Khối bên trái: Gợi ý sản phẩm (Bạn có thể quan tâm) */}
            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 -ml-[200px] bg-white rounded-2xl w-[900px] p-6 max-h-[90vh] overflow-y-auto hidden lg:block shadow-xl">
                <h3 className="text-2xl font-medium text-center mb-6">Bạn có thể quan tâm</h3>
                <div className="w-full relative">
                    <Swiper
                        modules={[Navigation, Pagination]}
                        spaceBetween={20}
                        slidesPerView={4}
                        navigation
                        pagination={{ clickable: true }}
                        className="pb-10"
                    >
                        {relatedProducts?.map((product) => (
                            <SwiperSlide key={product._id || product.id}>
                                <CardProduct product={product} />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            </div>

            {/* Khối bên phải: Mini Cart */}
            <div className="w-[400px] max-w-full bg-white h-full shadow-2xl flex flex-col z-10 transition-transform transform translate-x-0">
                <div className="p-4 border-b flex justify-between items-center relative">
                    <button onClick={onClose} className="text-gray-500 hover:text-black absolute left-4">
                        <X size={20} />
                    </button>
                    <h3 className="text-[20px] font-medium text-center w-full">Giỏ hàng của bạn</h3>
                </div>

                <div className="p-4 bg-gray-50 border-b flex flex-col items-center">
                    {remainingForFreeShipping > 0 ? (
                        <p className="text-[14px] text-gray-700 mb-2">
                            Thêm <span className="font-bold">{formatCurrency(remainingForFreeShipping)}</span> nữa để được miễn phí vận chuyển!
                        </p>
                    ) : (
                        <p className="text-[14px] text-green-600 mb-2 font-medium">
                            Tuyệt vời! Đơn hàng của bạn đã được miễn phí vận chuyển.
                        </p>
                    )}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                            className="bg-green-500 h-2 rounded-full transition-all duration-500" 
                            style={{ width: `${progressPercentage}%` }}
                        ></div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 bg-[#F5F8F9]">
                    {loading ? (
                        <div className="text-center py-10">Đang tải...</div>
                    ) : items.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">Giỏ hàng trống</div>
                    ) : (
                        <div className="space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-4 bg-blue-50/30 p-2 rounded-xl border border-blue-100">
                                    <div className="w-[80px] h-[100px] flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
                                        <img 
                                            src={getImageUrl(item.imageUrl) || "https://placehold.co/80x100"} 
                                            alt={item.productName} 
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="text-[14px] font-medium text-gray-800 line-clamp-1">{item.productName}</h4>
                                                <p className="text-[12px] text-gray-500 mt-1">{item.variantName}</p>
                                                <p className="text-[14px] font-bold text-red-600 mt-1">{formatCurrency(item.price)}</p>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center mt-2">
                                            <div className="flex items-center border rounded-md border-gray-300">
                                                <button 
                                                    onClick={() => handleUpdateQuantity(item.id, item.quantity - 1, item.selected)}
                                                    className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                                                >-</button>
                                                <span className="w-8 text-center text-[14px]">{item.quantity}</span>
                                                <button 
                                                    onClick={() => handleUpdateQuantity(item.id, item.quantity + 1, item.selected)}
                                                    className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100"
                                                >+</button>
                                            </div>
                                            <button 
                                                onClick={() => handleRemoveItem(item.id)}
                                                className="text-red-400 hover:text-red-600 p-1"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t bg-white">
                    <div className="flex justify-between items-center mb-4">
                        <span className="font-medium text-[16px]">Tổng cộng:</span>
                        <span className="font-bold text-[20px] text-red-600">{formatCurrency(totalAmount)}</span>
                    </div>
                    <div className="flex flex-col gap-2">
                        <button 
                            onClick={() => {
                                onClose();
                                if (!localStorage.getItem("token")) {
                                    alert("Vui lòng đăng nhập để thanh toán đơn hàng.");
                                    navigate("/login");
                                    return;
                                }
                                navigate("/checkout");
                            }}
                            className="w-full bg-[#A31621] text-white py-3 rounded-md font-medium text-[16px] hover:bg-red-800 transition"
                        >
                            Thanh toán
                        </button>
                        <button 
                            onClick={() => {
                                onClose();
                                navigate("/cart");
                            }}
                            className="w-full bg-[#6C757D] text-white py-3 rounded-md font-medium text-[16px] hover:bg-gray-600 transition"
                        >
                            Xem giỏ hàng
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddToCartModal;
