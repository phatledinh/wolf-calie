package com.phatle.wolf_calie.feature.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface OrderService {
    OrderResponse checkout(OrderCheckoutRequest request, String idempotencyKey);
    Page<OrderResponse> getMyOrders(Pageable pageable);
    OrderResponse getOrderById(Long id);
    OrderResponse cancelOrder(Long id, String reason);
    
    // Admin features
    OrderResponse updateOrderStatus(Long id, OrderStatus status);
    OrderResponse updateDelivery(Long id, DeliveryUpdateRequest request);
}
