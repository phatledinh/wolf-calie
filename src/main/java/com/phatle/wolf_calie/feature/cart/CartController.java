package com.phatle.wolf_calie.feature.cart;

import com.phatle.wolf_calie.dto.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getMyCart() {
        return ResponseEntity.ok(ApiResponse.success("Lấy giỏ hàng thành công", cartService.getMyCart()));
    }

    @PostMapping("/guest")
    public ResponseEntity<ApiResponse<CartResponse>> getGuestCart(@RequestBody java.util.List<CartItemRequest> items) {
        return ResponseEntity.ok(ApiResponse.success("Lấy giỏ hàng khách thành công", cartService.getGuestCart(items != null ? items : java.util.Collections.emptyList())));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(@Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Đã thêm vào giỏ hàng", cartService.addItem(request)));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(@PathVariable Long itemId,
                                                                @Valid @RequestBody CartItemUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật giỏ hàng thành công", cartService.updateItem(itemId, request)));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(@PathVariable Long itemId) {
        return ResponseEntity.ok(ApiResponse.success("Đã xóa sản phẩm khỏi giỏ hàng", cartService.removeItem(itemId)));
    }
}
