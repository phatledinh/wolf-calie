package com.phatle.wolf_calie.feature.cart;

import com.phatle.wolf_calie.exception.ResourceNotFoundException;
import com.phatle.wolf_calie.feature.product.ProductVariant;
import com.phatle.wolf_calie.feature.product.ProductVariantRepository;
import com.phatle.wolf_calie.feature.user.User;
import com.phatle.wolf_calie.feature.user.UserRepository;
import com.phatle.wolf_calie.security.AuthenticationFacade;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;
    private final AuthenticationFacade authenticationFacade;

    public CartServiceImpl(CartRepository cartRepository,
                           CartItemRepository cartItemRepository,
                           ProductVariantRepository variantRepository,
                           UserRepository userRepository,
                           AuthenticationFacade authenticationFacade) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.variantRepository = variantRepository;
        this.userRepository = userRepository;
        this.authenticationFacade = authenticationFacade;
    }

    @Override
    @Transactional(readOnly = true)
    public CartResponse getMyCart() {
        Cart cart = getOrCreateCart();
        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse addItem(CartItemRequest request) {
        Cart cart = getOrCreateCart();
        ProductVariant variant = variantRepository.findById(request.getVariantId())
                .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", request.getVariantId()));

        Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndVariantId(cart.getId(), variant.getId());

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
            item.setSelected(true); // Auto-select when adding more
            cartItemRepository.save(item);
        } else {
            CartItem newItem = new CartItem(cart, variant, request.getQuantity());
            cart.addItem(newItem);
            cartItemRepository.save(newItem);
        }

        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse updateItem(Long itemId, CartItemUpdateRequest request) {
        Cart cart = getOrCreateCart();
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", "id", itemId));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new IllegalArgumentException("Cart item does not belong to your cart");
        }

        item.setQuantity(request.getQuantity());
        item.setSelected(request.getSelected());
        cartItemRepository.save(item);

        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse removeItem(Long itemId) {
        Cart cart = getOrCreateCart();
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", "id", itemId));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new IllegalArgumentException("Cart item does not belong to your cart");
        }

        cart.removeItem(item);
        cartItemRepository.delete(item);

        return mapToResponse(cart);
    }

    @Override
    @Transactional(readOnly = true)
    public CartResponse getGuestCart(List<CartItemRequest> items) {
        CartResponse response = new CartResponse();
        response.setId(-1L); // Mock ID for guest cart

        List<CartItemDto> itemDtos = items.stream().map(req -> {
            Optional<ProductVariant> variantOpt = variantRepository.findById(req.getVariantId());
            if (variantOpt.isEmpty()) return null;
            
            ProductVariant variant = variantOpt.get();
            CartItemDto dto = new CartItemDto();
            dto.setId(variant.getId()); // Use variant ID as item ID for guest
            dto.setVariantId(variant.getId());
            dto.setProductName(variant.getProduct().getName());
            
            // Format variant name
            String colorName = variant.getColor() != null ? variant.getColor().getName() : "";
            String sizeName = variant.getSize() != null ? variant.getSize().getName() : "";
            String variantName = colorName.isEmpty() && sizeName.isEmpty() ? "" : colorName + " - " + sizeName;
            dto.setVariantName(variantName);
            
            // Set image
            if (variant.getProduct().getImages() != null && !variant.getProduct().getImages().isEmpty()) {
                dto.setImageUrl(variant.getProduct().getImages().iterator().next().getImageUrl());
            }

            dto.setPrice(variant.getSalePrice() != null ? variant.getSalePrice() : variant.getPrice());
            dto.setQuantity(req.getQuantity());
            dto.setSelected(true); // Always selected for guest display
            dto.setStockAvailable(variant.getStock());
            return dto;
        }).filter(java.util.Objects::nonNull).collect(Collectors.toList());

        response.setItems(itemDtos);

        BigDecimal subtotal = itemDtos.stream()
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        response.setSubtotal(subtotal);

        return response;
    }

    private Cart getOrCreateCart() {
        Long userId = authenticationFacade.getCurrentUserId();
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
            Cart newCart = new Cart(user);
            return cartRepository.save(newCart);
        });
    }

    private CartResponse mapToResponse(Cart cart) {
        CartResponse response = new CartResponse();
        response.setId(cart.getId());

        List<CartItemDto> itemDtos = cart.getItems().stream().map(item -> {
            CartItemDto dto = new CartItemDto();
            dto.setId(item.getId());
            dto.setVariantId(item.getVariant().getId());
            dto.setProductName(item.getVariant().getProduct().getName());
            
            // Format variant name (e.g. "Color - Size")
            String colorName = item.getVariant().getColor() != null ? item.getVariant().getColor().getName() : "";
            String sizeName = item.getVariant().getSize() != null ? item.getVariant().getSize().getName() : "";
            String variantName = colorName.isEmpty() && sizeName.isEmpty() ? "" : colorName + " - " + sizeName;
            dto.setVariantName(variantName);
            
            // Set first primary image or fallback
            if (item.getVariant().getProduct().getImages() != null && !item.getVariant().getProduct().getImages().isEmpty()) {
                dto.setImageUrl(item.getVariant().getProduct().getImages().iterator().next().getImageUrl());
            }

            dto.setPrice(item.getVariant().getSalePrice() != null ? item.getVariant().getSalePrice() : item.getVariant().getPrice());
            dto.setQuantity(item.getQuantity());
            dto.setSelected(item.isSelected());
            dto.setStockAvailable(item.getVariant().getStock());
            return dto;
        }).collect(Collectors.toList());

        response.setItems(itemDtos);

        BigDecimal subtotal = itemDtos.stream()
                .filter(CartItemDto::getSelected)
                .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        response.setSubtotal(subtotal);

        return response;
    }
}
