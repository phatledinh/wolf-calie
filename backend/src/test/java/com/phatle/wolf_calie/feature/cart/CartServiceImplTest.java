package com.phatle.wolf_calie.feature.cart;

import com.phatle.wolf_calie.exception.ResourceNotFoundException;
import com.phatle.wolf_calie.feature.product.Product;
import com.phatle.wolf_calie.feature.product.ProductVariant;
import com.phatle.wolf_calie.feature.product.ProductVariantRepository;
import com.phatle.wolf_calie.feature.user.User;
import com.phatle.wolf_calie.feature.user.UserRepository;
import com.phatle.wolf_calie.security.AuthenticationFacade;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartServiceImplTest {

    @Mock
    private CartRepository cartRepository;

    @Mock
    private CartItemRepository cartItemRepository;

    @Mock
    private ProductVariantRepository variantRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuthenticationFacade authenticationFacade;

    @InjectMocks
    private CartServiceImpl cartService;

    private User user;
    private Cart cart;
    private ProductVariant variant;
    private CartItem cartItem;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);

        cart = new Cart(user);
        cart.setId(10L);
        cart.setItems(new HashSet<>());

        Product product = new Product();
        product.setId(100L);
        product.setName("Test Product");

        variant = new ProductVariant();
        variant.setId(20L);
        variant.setProduct(product);
        variant.setPrice(new BigDecimal("100.00"));
        variant.setStock(50);

        cartItem = new CartItem(cart, variant, 2);
        cartItem.setId(30L);
    }

    @Test
    void getMyCart_CartExists_Success() {
        when(authenticationFacade.getCurrentUserId()).thenReturn(1L);
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));

        CartResponse response = cartService.getMyCart();

        assertNotNull(response);
        assertEquals(10L, response.getId());
        assertEquals(BigDecimal.ZERO, response.getSubtotal()); // empty cart
    }

    @Test
    void getMyCart_CartDoesNotExist_CreatesNewCart() {
        when(authenticationFacade.getCurrentUserId()).thenReturn(1L);
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.empty());
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(cartRepository.save(any(Cart.class))).thenReturn(cart);

        CartResponse response = cartService.getMyCart();

        assertNotNull(response);
        verify(cartRepository, times(1)).save(any(Cart.class));
    }

    @Test
    void addItem_NewItem_Success() {
        when(authenticationFacade.getCurrentUserId()).thenReturn(1L);
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));
        when(variantRepository.findById(20L)).thenReturn(Optional.of(variant));
        when(cartItemRepository.findByCartIdAndVariantId(10L, 20L)).thenReturn(Optional.empty());

        CartItemRequest request = new CartItemRequest();
        request.setVariantId(20L);
        request.setQuantity(1);

        CartResponse response = cartService.addItem(request);

        assertNotNull(response);
        verify(cartItemRepository, times(1)).save(any(CartItem.class));
        assertEquals(1, response.getItems().size());
    }

    @Test
    void addItem_ExistingItem_IncreasesQuantity() {
        cart.addItem(cartItem);
        when(authenticationFacade.getCurrentUserId()).thenReturn(1L);
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));
        when(variantRepository.findById(20L)).thenReturn(Optional.of(variant));
        when(cartItemRepository.findByCartIdAndVariantId(10L, 20L)).thenReturn(Optional.of(cartItem));

        CartItemRequest request = new CartItemRequest();
        request.setVariantId(20L);
        request.setQuantity(3);

        CartResponse response = cartService.addItem(request);

        assertNotNull(response);
        verify(cartItemRepository, times(1)).save(cartItem);
        assertEquals(5, cartItem.getQuantity()); // 2 + 3
    }
}
