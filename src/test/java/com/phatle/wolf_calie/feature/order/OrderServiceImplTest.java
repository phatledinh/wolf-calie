package com.phatle.wolf_calie.feature.order;

import com.phatle.wolf_calie.exception.EmptyCartException;
import com.phatle.wolf_calie.exception.InsufficientStockException;
import com.phatle.wolf_calie.feature.cart.Cart;
import com.phatle.wolf_calie.feature.cart.CartItem;
import com.phatle.wolf_calie.feature.cart.CartRepository;
import com.phatle.wolf_calie.feature.product.Product;
import com.phatle.wolf_calie.feature.product.ProductVariant;
import com.phatle.wolf_calie.feature.user.User;
import com.phatle.wolf_calie.feature.user.UserRepository;
import com.phatle.wolf_calie.security.AuthenticationFacade;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private CartRepository cartRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AuthenticationFacade authenticationFacade;
    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private OrderServiceImpl orderService;

    private User user;
    private Cart cart;
    private ProductVariant variant;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);

        Product product = new Product();
        product.setId(10L);
        product.setName("Shirt");

        variant = new ProductVariant();
        variant.setId(100L);
        variant.setProduct(product);
        variant.setPrice(new BigDecimal("200000"));
        variant.setStock(10);
        variant.setSku("SKU-1");

        cart = new Cart(user);
        cart.setId(10L);
        
        CartItem item = new CartItem(cart, variant, 2);
        item.setId(50L);
        item.setSelected(true);
        Set<CartItem> items = new HashSet<>();
        items.add(item);
        cart.setItems(items);
    }

    @Test
    void checkout_IdempotencyKeyExists_ReturnsExistingOrder() {
        String key = "test-key";
        Order existingOrder = new Order();
        existingOrder.setId(99L);
        existingOrder.setStatus(OrderStatus.PENDING);
        existingOrder.setTotalAmount(new BigDecimal("100"));

        when(orderRepository.findByIdempotencyKey(key)).thenReturn(Optional.of(existingOrder));

        OrderResponse response = orderService.checkout(new OrderCheckoutRequest(), key);

        assertEquals(99L, response.getId());
        verify(userRepository, never()).findById(any()); // Should exit early
    }

    @Test
    void checkout_Success_PublishesEventAndClearsCart() {
        OrderCheckoutRequest request = new OrderCheckoutRequest();
        request.setReceiverName("John Doe");
        request.setReceiverPhone("0123456789");
        request.setProvinceId("01");
        request.setDistrictId("001");
        request.setWardId("00001");
        request.setStreetAddress("123 Street");
        request.setPaymentMethod(PaymentMethod.COD);

        when(authenticationFacade.getCurrentUserId()).thenReturn(1L);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));
        when(orderRepository.save(any(Order.class))).thenAnswer(i -> {
            Order o = i.getArgument(0);
            o.setId(1001L);
            return o;
        });

        OrderResponse response = orderService.checkout(request, "new-key");

        assertNotNull(response);
        assertEquals(1001L, response.getId());

        // Subtotal = 200,000 * 2 = 400,000
        // Total = 400,000 + 30,000 (shipping) = 430,000
        assertEquals(0, new BigDecimal("430000").compareTo(response.getTotalAmount()));

        // Cart item should be removed
        assertEquals(0, cart.getItems().size());
        verify(cartRepository, times(1)).save(cart);

        // Event should be published
        ArgumentCaptor<OrderCreatedEvent> eventCaptor = ArgumentCaptor.forClass(OrderCreatedEvent.class);
        verify(eventPublisher, times(1)).publishEvent(eventCaptor.capture());
        assertEquals(1001L, eventCaptor.getValue().orderId());
    }

    @Test
    void checkout_InsufficientStock_ThrowsException() {
        OrderCheckoutRequest request = new OrderCheckoutRequest();
        variant.setStock(1); // Set stock lower than cart item quantity (2)

        when(authenticationFacade.getCurrentUserId()).thenReturn(1L);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));

        assertThrows(InsufficientStockException.class, () -> orderService.checkout(request, "some-key"));
        verify(orderRepository, never()).save(any());
    }
    
    @Test
    void checkout_EmptyCart_ThrowsException() {
        OrderCheckoutRequest request = new OrderCheckoutRequest();
        cart.getItems().clear(); // Empty cart

        when(authenticationFacade.getCurrentUserId()).thenReturn(1L);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));

        assertThrows(EmptyCartException.class, () -> orderService.checkout(request, "some-key"));
        verify(orderRepository, never()).save(any());
    }
}
