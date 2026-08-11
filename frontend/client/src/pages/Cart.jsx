import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Truck } from "lucide-react";
import cartApi from "../services/cartApi";
import { getImageUrl } from "../../utils/image";

const Cart = () => {
    const navigate = useNavigate();
    const [cartData, setCartData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const res = await cartApi.getCart();
            if (res) {
                setCartData(res.data !== undefined ? res.data : res);
            }
        } catch (error) {
            console.error("Lỗi khi lấy giỏ hàng:", error);
            // Có thể giỏ hàng trống hoặc chưa đăng nhập
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const handleUpdateQuantity = async (itemId, newQuantity, selected) => {
        if (newQuantity < 1) return;
        try {
            await cartApi.updateCartItem(itemId, { quantity: newQuantity, selected });
            fetchCart();
        } catch (error) {
            console.error("Lỗi cập nhật số lượng:", error);
            alert(error.response?.data?.message || "Có lỗi xảy ra");
        }
    };

    const handleToggleSelect = async (itemId, currentQuantity, currentSelected) => {
        try {
            await cartApi.updateCartItem(itemId, { quantity: currentQuantity, selected: !currentSelected });
            fetchCart();
        } catch (error) {
            console.error("Lỗi cập nhật chọn/bỏ chọn:", error);
        }
    };

    const handleRemoveItem = async (itemId) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?")) return;
        try {
            await cartApi.removeCartItem(itemId);
            fetchCart();
        } catch (error) {
            console.error("Lỗi xóa sản phẩm:", error);
        }
    };

    const handleRemoveSelected = async () => {
        if (!cartData || !cartData.items) return;
        const selectedItems = cartData.items.filter(item => item.selected);
        if (selectedItems.length === 0) {
            alert("Vui lòng chọn ít nhất 1 sản phẩm để xóa");
            return;
        }
        if (!window.confirm("Bạn có chắc muốn xóa các sản phẩm đã chọn?")) return;

        try {
            // Xóa tuần tự hoặc Promise.all (trong thực tế backend nên có API xóa nhiều)
            await Promise.all(selectedItems.map(item => cartApi.removeCartItem(item.id)));
            fetchCart();
        } catch (error) {
            console.error("Lỗi xóa sản phẩm đã chọn:", error);
        }
    };

    const handleToggleSelectAll = async (e) => {
        const checked = e.target.checked;
        if (!cartData || !cartData.items) return;
        try {
            await Promise.all(cartData.items.map(item => 
                cartApi.updateCartItem(item.id, { quantity: item.quantity, selected: checked })
            ));
            fetchCart();
        } catch (error) {
            console.error("Lỗi chọn tất cả:", error);
        }
    };

    if (loading) {
        return <div className="text-center py-20">Đang tải giỏ hàng...</div>;
    }

    const items = cartData?.items || [];
    const isAllSelected = items.length > 0 && items.every(item => item.selected);
    const selectedItemsCount = items.filter(item => item.selected).length;
    
    // Tính tổng tiền cho những item được chọn
    const totalAmount = items
        .filter(item => item.selected)
        .reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    return (
        <div>
            <div className="container">
                <div className="bg-gray-300 w-full h-[1px]"></div>
                <ul className="py-2 px-4 md:px-16 lg:px-36 flex gap-2 text-[18px]">
                    <li className="text-green-600 after:content-['/'] after:ml-2 after:text-gray-500">
                        <Link to="/">Trang chủ</Link>
                    </li>
                    <li>Giỏ hàng</li>
                </ul>
                <div className="bg-gray-300 w-full h-[1px]"></div>
            </div>

            <div className="container py-4 px-4 md:px-16 lg:px-36 min-h-[350px]">
                <div className="rounded-2xl bg-white p-4 shadow">
                    <h1 className="text-[24px] font-medium mb-4 uppercase">
                        Giỏ hàng của bạn
                    </h1>

                    {items.length === 0 ? (
                        <div className="text-center py-10">
                            <p className="text-gray-500 mb-4">Giỏ hàng của bạn đang trống</p>
                            <Link to="/" className="bg-black text-white px-6 py-2 rounded-md hover:bg-gray-800 transition">
                                Tiếp tục mua sắm
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-12 gap-4">
                            <div className="col-span-12 lg:col-span-7 space-y-4">
                                <div className="rounded-xl py-2 px-3 flex justify-between items-center border border-gray-300">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={isAllSelected}
                                            onChange={handleToggleSelectAll}
                                            className="w-[20px] h-[20px] border border-black cursor-pointer"
                                        />
                                        <span className="text-gray-700">
                                            Chọn tất cả ({items.length})
                                        </span>
                                    </div>
                                    <button 
                                        onClick={handleRemoveSelected}
                                        className="bg-black text-white px-3 py-1 rounded-md font-semibold text-sm hover:bg-red-600 transition"
                                    >
                                        <i className="fa-solid fa-trash mr-1"></i> Xóa đã chọn
                                    </button>
                                </div>

                                {items.map((item) => (
                                    <div key={item.id} className="grid grid-cols-12 border rounded-xl p-3">
                                        <div className="col-span-3">
                                            <div className="flex items-center gap-2 h-full">
                                                <input
                                                    type="checkbox"
                                                    checked={item.selected}
                                                    onChange={() => handleToggleSelect(item.id, item.quantity, item.selected)}
                                                    className="w-[20px] h-[20px] border border-black cursor-pointer"
                                                />
                                                <img
                                                    src={getImageUrl(item.imageUrl) || "https://placehold.co/150"}
                                                    alt={item.productName}
                                                    className="h-[140px] object-contain"
                                                />
                                            </div>
                                        </div>
                                        <div className="col-span-9">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex justify-between">
                                                    <p className="font-semibold">
                                                        {item.productName}
                                                    </p>
                                                    <Trash2 
                                                        className="cursor-pointer text-gray-400 hover:text-red-500 transition" 
                                                        onClick={() => handleRemoveItem(item.id)}
                                                    />
                                                </div>
                                                <p className="text-[14px] text-gray-500">
                                                    {item.variantName}
                                                </p>
                                                <div className="flex justify-between">
                                                    <p className="text-gray-800">Giá:</p>
                                                    <p className="text-[#00A993] text-[15px]">
                                                        {formatCurrency(item.price)}
                                                    </p>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <p className="text-gray-800">Số lượng:</p>
                                                    <div className="flex items-center border rounded-md overflow-hidden">
                                                        <button 
                                                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1, item.selected)}
                                                            className="px-2 py-1 text-gray-600 hover:bg-gray-200"
                                                            disabled={item.quantity <= 1}
                                                        >
                                                            −
                                                        </button>
                                                        <input
                                                            type="text"
                                                            value={item.quantity}
                                                            readOnly
                                                            className="w-12 text-center border-x border-gray-300 py-1"
                                                        />
                                                        <button 
                                                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1, item.selected)}
                                                            className="px-2 py-1 text-gray-600 hover:bg-gray-200"
                                                            disabled={item.quantity >= item.stockAvailable}
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="flex justify-between">
                                                    <p className="text-gray-800">Tổng:</p>
                                                    <p className="text-[16px] text-red-500 font-medium">
                                                        {formatCurrency(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="col-span-12 lg:col-span-5">
                                <div className="border border-gray-300 rounded-xl p-4 space-y-4 sticky top-4">
                                    <p className="font-medium text-2xl">
                                        Chi tiết đơn hàng
                                    </p>
                                    <div className="flex justify-between items-center">
                                        <p className="uppercase">Tổng tiền ({selectedItemsCount} SP)</p>
                                        <p className="font-bold text-lg text-red-600">
                                            {formatCurrency(totalAmount)}
                                        </p>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <p className="uppercase">Giảm giá</p>
                                        <p className="font-bold text-lg text-red-600">
                                            0 ₫
                                        </p>
                                    </div>
                                    <div className="w-full h-1 bg-gray-500"></div>
                                    <div className="flex justify-between items-center">
                                        <p className="uppercase">Thành tiền</p>
                                        <p className="font-bold text-lg text-red-600">
                                            {formatCurrency(totalAmount)}
                                        </p>
                                    </div>
                                    <div className="flex gap-1 text-sm">
                                        <Truck className="text-[#00A993] w-5 h-5 flex-shrink-0" />
                                        <span>
                                            Đơn hàng sẽ được tính phí vận chuyển ở bước thanh toán.
                                        </span>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            if (selectedItemsCount === 0) {
                                                alert("Vui lòng chọn sản phẩm để thanh toán");
                                                return;
                                            }
                                            if (!localStorage.getItem("token")) {
                                                alert("Vui lòng đăng nhập để thanh toán đơn hàng.");
                                                navigate("/login");
                                                return;
                                            }
                                            navigate("/checkout");
                                        }}
                                        className={`w-full my-2 py-3 rounded-xl text-black font-semibold transition ${selectedItemsCount > 0 ? 'bg-[#FFC84A] hover:bg-[#ffb700]' : 'bg-gray-300 cursor-not-allowed'}`}
                                    >
                                        Tiến hành thanh toán
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Cart;
