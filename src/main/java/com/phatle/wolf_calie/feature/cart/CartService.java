package com.phatle.wolf_calie.feature.cart;

public interface CartService {
    CartResponse getMyCart();
    CartResponse addItem(CartItemRequest request);
    CartResponse updateItem(Long itemId, CartItemUpdateRequest request);
    CartResponse removeItem(Long itemId);
    CartResponse getGuestCart(java.util.List<CartItemRequest> items);
}
