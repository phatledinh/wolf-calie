import React, { useState, useEffect } from "react";
import { CircleUser, ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import cartApi from "../services/cartApi";
import orderApi from "../services/orderApi";

const Checkout = () => {
    const navigate = useNavigate();
    const [cartData, setCartData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        receiverName: "",
        receiverPhone: "",
        provinceId: "01",
        districtId: "001",
        wardId: "00001",
        streetAddress: "",
        note: "",
        paymentMethod: "COD"
    });

    useEffect(() => {
        const fetchCart = async () => {
            try {
                const res = await cartApi.getCart();
                if (res && res.data) {
                    // Chỉ lấy các item đã chọn
                    const selectedItems = res.data.items.filter(item => item.selected);
                    if (selectedItems.length === 0) {
                        alert("Không có sản phẩm nào được chọn để thanh toán");
                        navigate("/cart");
                        return;
                    }
                    setCartData({ ...res.data, items: selectedItems });
                }
            } catch (error) {
                console.error("Lỗi khi lấy giỏ hàng:", error);
                navigate("/cart");
            } finally {
                setLoading(false);
            }
        };
        fetchCart();
    }, [navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckout = async () => {
        if (!formData.receiverName || !formData.receiverPhone || !formData.streetAddress) {
            alert("Vui lòng điền đầy đủ thông tin giao hàng!");
            return;
        }

        try {
            setIsSubmitting(true);
            const idempotencyKey = "checkout-" + new Date().getTime(); // Simple key for frontend
            
            const payload = {
                cartItemIds: cartData.items.map(item => item.id),
                ...formData
            };

            const res = await orderApi.checkout(payload, idempotencyKey);
            if (res && res.data) {
                alert("Đặt hàng thành công!");
                // Chuyển hướng về trang lịch sử đơn hàng hoặc trang chủ
                navigate("/");
            }
        } catch (error) {
            console.error("Lỗi đặt hàng:", error);
            alert(error.response?.data?.message || "Có lỗi xảy ra khi đặt hàng");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return <div className="text-center py-20">Đang chuẩn bị trang thanh toán...</div>;
    }

    const items = cartData?.items || [];
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shippingFee = 30000; // Fake shipping fee as defined in backend
    const totalAmount = subtotal + shippingFee;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    return (
        <div className="container">
            <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 lg:col-span-7 py-8 px-4 md:px-16 lg:px-36">
                    <div className="flex justify-center mb-8">
                        {/* Logo here if needed */}
                        <h1 className="text-3xl font-bold tracking-widest uppercase">WOLF CALIE</h1>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold text-[18px]">
                                    Thông tin nhận hàng
                                </h4>
                                <div className="flex items-center text-[#FF7B18] gap-1 font-bold cursor-pointer">
                                    <CircleUser size={18} />
                                    <span className="text-[14px]">
                                        Đăng nhập
                                    </span>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    name="receiverName"
                                    value={formData.receiverName}
                                    onChange={handleInputChange}
                                    placeholder="Họ và tên người nhận"
                                    className="border-gray-300 border-1 rounded-[5px] w-full h-10 px-3 focus:outline-none focus:border-black"
                                />
                                <input
                                    type="text"
                                    name="receiverPhone"
                                    value={formData.receiverPhone}
                                    onChange={handleInputChange}
                                    placeholder="Số điện thoại"
                                    className="border-gray-300 border-1 rounded-[5px] w-full h-10 px-3 focus:outline-none focus:border-black"
                                />
                                <input
                                    type="text"
                                    name="streetAddress"
                                    value={formData.streetAddress}
                                    onChange={handleInputChange}
                                    placeholder="Địa chỉ chi tiết (Số nhà, đường...)"
                                    className="border-gray-300 border-1 rounded-[5px] w-full h-10 px-3 focus:outline-none focus:border-black"
                                />
                                <textarea
                                    name="note"
                                    value={formData.note}
                                    onChange={handleInputChange}
                                    placeholder="Ghi chú (Tùy chọn)"
                                    className="border-gray-300 border-1 rounded-[5px] w-full h-20 px-3 py-2 focus:outline-none focus:border-black"
                                ></textarea>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-bold text-[18px] mb-4">
                                Vận chuyển
                            </h4>
                            <div className="flex items-center justify-between border-gray-300 border-1 rounded-[5px] w-full h-12 px-3 py-2">
                                <div className="flex gap-2 items-center">
                                    <div className="flex items-center justify-center rounded-full h-5 w-5 bg-[#FF7B18]">
                                        <div className="rounded-full h-1 w-1 bg-white"></div>
                                    </div>
                                    <span>Giao hàng tiêu chuẩn</span>
                                </div>
                                <span>{formatCurrency(shippingFee)}</span>
                            </div>

                            <h4 className="font-bold text-[18px] mt-6 mb-4">
                                Thanh toán
                            </h4>
                            <div className="flex items-center justify-between border-gray-300 border-1 rounded-[5px] w-full h-12 px-3 py-2">
                                <div className="flex gap-2 items-center">
                                    <input 
                                        type="radio" 
                                        name="paymentMethod" 
                                        value="COD" 
                                        checked={formData.paymentMethod === 'COD'}
                                        onChange={handleInputChange}
                                        className="h-4 w-4 text-[#FF7B18]" 
                                    />
                                    <span>Thanh toán khi nhận hàng (COD)</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between border-gray-300 border-1 rounded-[5px] w-full h-12 px-3 py-2 mt-2 opacity-50">
                                <div className="flex gap-2 items-center">
                                    <input 
                                        type="radio" 
                                        name="paymentMethod" 
                                        value="VN_PAY"
                                        disabled
                                        className="h-4 w-4" 
                                    />
                                    <span>Chuyển khoản VNPay (Sắp ra mắt)</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="w-full h-[1px] bg-gray-200 mt-14"></div>
                    <div className="flex justify-center md:justify-end flex-wrap gap-4 mt-4 mb-8">
                        <span className="text-[#FF7B18] text-[14px] font-medium cursor-pointer hover:underline">Chính sách hoàn trả</span>
                        <span className="text-[#FF7B18] text-[14px] font-medium cursor-pointer hover:underline">Chính sách bảo mật</span>
                        <span className="text-[#FF7B18] text-[14px] font-medium cursor-pointer hover:underline">Điều khoản sử dụng</span>
                    </div>
                </div>

                <div className="col-span-12 lg:col-span-5 px-4 md:px-16 lg:px-10 py-8 bg-[#FAFAFA] border-l-[1px] border-gray-200 min-h-screen">
                    <h4 className="font-bold text-[18px] mb-4">
                        Đơn hàng ({items.length} sản phẩm)
                    </h4>
                    <div className="w-full h-[1px] bg-gray-200 mb-4"></div>
                    
                    <div className="max-h-[350px] overflow-y-auto pr-2 space-y-4">
                        {items.map(item => (
                            <div key={item.id} className="grid grid-cols-10 items-center">
                                <div className="col-span-2">
                                    <div className="relative w-16 h-16 border rounded-md bg-white flex items-center justify-center p-1">
                                        <img
                                            src={item.imageUrl || "https://placehold.co/150"}
                                            className="w-full h-full object-contain"
                                            alt={item.productName}
                                        />
                                        <div className="absolute flex items-center justify-center rounded-full bg-[#FF7B18] w-5 h-5 -top-2 -right-2 text-white text-[11px] font-bold">
                                            {item.quantity}
                                        </div>
                                    </div>
                                </div>
                                <div className="col-span-8 pl-4">
                                    <h5 className="text-sm font-semibold truncate">{item.productName}</h5>
                                    <div className="flex justify-between items-center mt-1">
                                        <span className="text-gray-500 text-[12px]">
                                            {item.variantName}
                                        </span>
                                        <span className="text-gray-800 font-medium text-[14px]">
                                            {formatCurrency(item.price * item.quantity)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="w-full h-[1px] bg-gray-200 mt-6 mb-4"></div>
                    
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-[14px] text-gray-600">Tạm tính</span>
                            <span className="text-[15px] font-medium">{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-[14px] text-gray-600">Phí vận chuyển</span>
                            <span className="text-[15px] font-medium">{formatCurrency(shippingFee)}</span>
                        </div>
                    </div>

                    <div className="w-full h-[1px] bg-gray-200 my-4"></div>
                    
                    <div className="flex justify-between items-center mb-8">
                        <span className="text-[16px] font-medium">Tổng cộng</span>
                        <span className="text-red-500 text-[20px] font-bold">
                            {formatCurrency(totalAmount)}
                        </span>
                    </div>
                    
                    <div className="flex justify-between items-center flex-wrap-reverse gap-4">
                        <div 
                            className="flex items-center cursor-pointer text-[#FF7B18] hover:text-[#e66a0f] transition"
                            onClick={() => navigate('/cart')}
                        >
                            <ChevronLeft size={18} />
                            <span className="text-sm">Quay về giỏ hàng</span>
                        </div>
                        <button 
                            onClick={handleCheckout}
                            disabled={isSubmitting}
                            className={`rounded-[5px] px-8 py-3 text-white text-[15px] font-medium transition flex-1 md:flex-none ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#FF7B18] hover:bg-[#e66a0f]'}`}
                        >
                            {isSubmitting ? 'Đang xử lý...' : 'Đặt hàng'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
