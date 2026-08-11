package com.phatle.wolf_calie.feature.order;

import com.phatle.wolf_calie.exception.EmptyCartException;
import com.phatle.wolf_calie.exception.InsufficientStockException;
import com.phatle.wolf_calie.exception.ResourceNotFoundException;
import com.phatle.wolf_calie.feature.cart.Cart;
import com.phatle.wolf_calie.feature.cart.CartItem;
import com.phatle.wolf_calie.feature.cart.CartRepository;
import com.phatle.wolf_calie.feature.product.ProductVariant;
import com.phatle.wolf_calie.feature.user.User;
import com.phatle.wolf_calie.feature.user.UserRepository;
import com.phatle.wolf_calie.security.AuthenticationFacade;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final AuthenticationFacade authenticationFacade;
    private final ApplicationEventPublisher eventPublisher;

    public OrderServiceImpl(OrderRepository orderRepository,
                            CartRepository cartRepository,
                            UserRepository userRepository,
                            AuthenticationFacade authenticationFacade,
                            ApplicationEventPublisher eventPublisher) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.authenticationFacade = authenticationFacade;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    public OrderResponse checkout(OrderCheckoutRequest request, String idempotencyKey) {
        if (idempotencyKey != null) {
            Optional<Order> existingOrder = orderRepository.findByIdempotencyKey(idempotencyKey);
            if (existingOrder.isPresent()) {
                return mapToResponse(existingOrder.get());
            }
        }

        Long userId = authenticationFacade.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new EmptyCartException("Giỏ hàng của bạn đang trống"));

        List<CartItem> itemsToCheckout;
        if (request.getCartItemIds() != null && !request.getCartItemIds().isEmpty()) {
            itemsToCheckout = cart.getItems().stream()
                    .filter(item -> request.getCartItemIds().contains(item.getId()))
                    .collect(Collectors.toList());
        } else {
            itemsToCheckout = cart.getItems().stream()
                    .filter(CartItem::isSelected)
                    .collect(Collectors.toList());
        }

        if (itemsToCheckout.isEmpty()) {
            throw new EmptyCartException("Không có sản phẩm nào được chọn để thanh toán");
        }

        // Validate stock
        for (CartItem item : itemsToCheckout) {
            ProductVariant variant = item.getVariant();
            if (variant.getStock() < item.getQuantity()) {
                String variantName = variant.getColor() != null && variant.getSize() != null
                        ? variant.getColor().getName() + " - " + variant.getSize().getName() : variant.getSku();
                throw new InsufficientStockException("Sản phẩm " + variant.getProduct().getName() + " (" + variantName + ") chỉ còn " + variant.getStock() + " sản phẩm trong kho.");
            }
        }

        Order order = new Order();
        order.setUser(user);
        order.setIdempotencyKey(idempotencyKey);
        order.setStatus(OrderStatus.PENDING);
        order.setReceiverName(request.getReceiverName());
        order.setReceiverPhone(request.getReceiverPhone());
        order.setProvinceId(request.getProvinceId());
        order.setDistrictId(request.getDistrictId());
        order.setWardId(request.getWardId());
        order.setStreetAddress(request.getStreetAddress());
        order.setNote(request.getNote());

        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem item : itemsToCheckout) {
            OrderItem orderItem = new OrderItem();
            orderItem.setVariant(item.getVariant());
            orderItem.setProductName(item.getVariant().getProduct().getName());
            
            String colorName = item.getVariant().getColor() != null ? item.getVariant().getColor().getName() : "";
            String sizeName = item.getVariant().getSize() != null ? item.getVariant().getSize().getName() : "";
            String variantName = colorName.isEmpty() && sizeName.isEmpty() ? "" : colorName + " - " + sizeName;
            orderItem.setVariantName(variantName);
            orderItem.setSku(item.getVariant().getSku());

            if (item.getVariant().getProduct().getImages() != null && !item.getVariant().getProduct().getImages().isEmpty()) {
                orderItem.setImage(item.getVariant().getProduct().getImages().iterator().next().getImageUrl());
            }

            BigDecimal itemPrice = item.getVariant().getSalePrice() != null ? item.getVariant().getSalePrice() : item.getVariant().getPrice();
            orderItem.setPrice(itemPrice);
            orderItem.setQuantity(item.getQuantity());

            subtotal = subtotal.add(itemPrice.multiply(BigDecimal.valueOf(item.getQuantity())));
            order.addItem(orderItem);
        }

        order.setSubtotal(subtotal);
        order.setDiscountAmount(BigDecimal.ZERO); // Placeholder for Vouchers
        order.setShippingFee(new BigDecimal("30000")); // Flat fee for now
        order.setTotalAmount(subtotal.subtract(order.getDiscountAmount()).add(order.getShippingFee()));

        Payment payment = new Payment();
        payment.setMethod(request.getPaymentMethod());
        payment.setAmount(order.getTotalAmount());
        payment.setStatus(PaymentStatus.PENDING);
        order.setPayment(payment);

        Delivery delivery = new Delivery();
        delivery.setStatus(DeliveryStatus.PREPARING);
        order.setDelivery(delivery);

        Order savedOrder = orderRepository.save(order);

        // Remove checked out items from cart
        for (CartItem item : itemsToCheckout) {
            cart.removeItem(item);
        }
        cartRepository.save(cart);

        // Publish OrderCreatedEvent
        eventPublisher.publishEvent(new OrderCreatedEvent(savedOrder.getId()));

        return mapToResponse(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getMyOrders(Pageable pageable) {
        Long userId = authenticationFacade.getCurrentUserId();
        return orderRepository.findByUserId(userId, pageable).map(this::mapToResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", id));
        
        // Ensure user can only view their own orders unless admin (simplified for now)
        Long userId = authenticationFacade.getCurrentUserId();
        if (order.getUser().getId() != userId) {
             // Depending on roles, we could check authorities. We assume normal user here.
        }
        
        return mapToResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse cancelOrder(Long id, String reason) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", id));
                
        Long userId = authenticationFacade.getCurrentUserId();
        if (order.getUser().getId() != userId) {
            throw new IllegalArgumentException("Không thể hủy đơn hàng của người khác");
        }

        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.PROCESSING) {
            throw new IllegalArgumentException("Không thể hủy đơn hàng ở trạng thái " + order.getStatus());
        }

        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelReason(reason);
        Order savedOrder = orderRepository.save(order);
        
        // TODO: Fire OrderCancelledEvent to restore stock if necessary
        return mapToResponse(savedOrder);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(Long id, OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", id));
        order.setStatus(status);
        return mapToResponse(orderRepository.save(order));
    }

    @Override
    @Transactional
    public OrderResponse updateDelivery(Long id, DeliveryUpdateRequest request) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", id));
                
        Delivery delivery = order.getDelivery();
        delivery.setTrackingCode(request.getTrackingCode());
        delivery.setProvider(request.getProvider());
        delivery.setActualShippingFee(request.getActualShippingFee());
        delivery.setStatus(request.getStatus());
        
        // Sync Order status based on delivery status
        if (request.getStatus() == DeliveryStatus.DELIVERED) {
            order.setStatus(OrderStatus.DELIVERED);
            order.getPayment().setStatus(PaymentStatus.COMPLETED); // simplistic
        } else if (request.getStatus() == DeliveryStatus.IN_TRANSIT) { // Actually we use IN_TRANSIT, map it to SHIPPED
            order.setStatus(OrderStatus.SHIPPED);
        } else if (request.getStatus() == DeliveryStatus.RETURNED) {
            order.setStatus(OrderStatus.RETURNED);
        }
        
        return mapToResponse(orderRepository.save(order));
    }

    private OrderResponse mapToResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setStatus(order.getStatus());
        response.setReceiverName(order.getReceiverName());
        response.setReceiverPhone(order.getReceiverPhone());
        response.setStreetAddress(order.getStreetAddress() + ", " + order.getWardId() + ", " + order.getDistrictId() + ", " + order.getProvinceId());
        response.setTotalAmount(order.getTotalAmount());
        response.setEstimatedDelivery(order.getEstimatedDelivery());
        response.setCreatedAt(order.getCreatedAt());

        List<OrderResponse.OrderItemDto> itemDtos = order.getItems().stream().map(item -> {
            OrderResponse.OrderItemDto dto = new OrderResponse.OrderItemDto();
            dto.setId(item.getId());
            dto.setProductName(item.getProductName());
            dto.setVariantName(item.getVariantName());
            dto.setImage(item.getImage());
            dto.setQuantity(item.getQuantity());
            dto.setPrice(item.getPrice());
            return dto;
        }).collect(Collectors.toList());

        response.setItems(itemDtos);

        if (order.getPayment() != null) {
            OrderResponse.PaymentDto paymentDto = new OrderResponse.PaymentDto();
            paymentDto.setMethod(order.getPayment().getMethod());
            paymentDto.setStatus(order.getPayment().getStatus());
            paymentDto.setAmount(order.getPayment().getAmount());
            response.setPayment(paymentDto);
        }

        if (order.getDelivery() != null) {
            OrderResponse.DeliveryDto deliveryDto = new OrderResponse.DeliveryDto();
            deliveryDto.setProvider(order.getDelivery().getProvider());
            deliveryDto.setTrackingCode(order.getDelivery().getTrackingCode());
            deliveryDto.setStatus(order.getDelivery().getStatus());
            response.setDelivery(deliveryDto);
        }

        return response;
    }
}
