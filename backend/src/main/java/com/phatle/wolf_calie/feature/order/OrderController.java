package com.phatle.wolf_calie.feature.order;

import com.phatle.wolf_calie.dto.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<OrderResponse>> checkout(
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody OrderCheckoutRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Đặt hàng thành công", orderService.checkout(request, idempotencyKey)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> getMyOrders(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách đơn hàng thành công", orderService.getMyOrders(pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Lấy thông tin đơn hàng thành công", orderService.getOrderById(id)));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(
            @PathVariable Long id,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(ApiResponse.success("Hủy đơn hàng thành công", orderService.cancelOrder(id, reason)));
    }

    // Admin endpoints
    
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable Long id,
            @RequestParam OrderStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật trạng thái đơn hàng thành công", orderService.updateOrderStatus(id, status)));
    }

    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @PutMapping("/{id}/deliveries")
    public ResponseEntity<ApiResponse<OrderResponse>> updateDelivery(
            @PathVariable Long id,
            @Valid @RequestBody DeliveryUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật giao hàng thành công", orderService.updateDelivery(id, request)));
    }
}
