import axios from './axios_customize';

const getLocalCart = () => {
    return JSON.parse(localStorage.getItem('guestCart')) || [];
};

const setLocalCart = (cart) => {
    localStorage.setItem('guestCart', JSON.stringify(cart));
};

const hasToken = () => !!localStorage.getItem("token");

const cartApi = {
    // Lấy thông tin giỏ hàng
    getCart: () => {
        if (hasToken()) {
            return axios.get('/api/v1/cart');
        } else {
            const localCart = getLocalCart();
            return axios.post('/api/v1/cart/guest', localCart);
        }
    },

    // Thêm sản phẩm vào giỏ
    addToCart: (data) => {
        if (hasToken()) {
            return axios.post('/api/v1/cart/items', data);
        } else {
            const cart = getLocalCart();
            const existingItem = cart.find(item => item.variantId === data.variantId);
            if (existingItem) {
                existingItem.quantity += data.quantity;
            } else {
                cart.push({ variantId: data.variantId, quantity: data.quantity });
            }
            setLocalCart(cart);
            return Promise.resolve({ data: { message: "Success" } });
        }
    },

    // Cập nhật sản phẩm trong giỏ (số lượng, chọn/bỏ chọn)
    updateCartItem: (id, data) => {
        if (hasToken()) {
            return axios.put(`/api/v1/cart/items/${id}`, data);
        } else {
            const cart = getLocalCart();
            const item = cart.find(item => item.variantId === id);
            if (item) {
                if (data.quantity !== undefined) item.quantity = data.quantity;
            }
            setLocalCart(cart);
            return Promise.resolve({ data: { message: "Success" } });
        }
    },

    // Xóa sản phẩm khỏi giỏ
    removeCartItem: (id) => {
        if (hasToken()) {
            return axios.delete(`/api/v1/cart/items/${id}`);
        } else {
            let cart = getLocalCart();
            cart = cart.filter(item => item.variantId !== id);
            setLocalCart(cart);
            return Promise.resolve({ data: { message: "Success" } });
        }
    }
};

export default cartApi;
