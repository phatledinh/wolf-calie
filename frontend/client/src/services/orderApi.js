import axios from './axios_customize';

const orderApi = {
    // Lấy danh sách đơn hàng của tôi
    getMyOrders: (params) => {
        return axios.get('/api/v1/orders', { params });
    },

    // Lấy chi tiết đơn hàng
    getOrderById: (id) => {
        return axios.get(`/api/v1/orders/${id}`);
    },

    // Đặt hàng
    checkout: (data, idempotencyKey) => {
        return axios.post('/api/v1/orders/checkout', data, {
            headers: {
                'Idempotency-Key': idempotencyKey
            }
        });
    },

    // Hủy đơn hàng
    cancelOrder: (id, reason) => {
        return axios.put(`/api/v1/orders/${id}/cancel`, null, {
            params: { reason }
        });
    }
};

export default orderApi;
