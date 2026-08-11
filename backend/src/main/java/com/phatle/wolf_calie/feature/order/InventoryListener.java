package com.phatle.wolf_calie.feature.order;

import com.phatle.wolf_calie.feature.inventory.InventoryAdjustmentRequest;
import com.phatle.wolf_calie.feature.inventory.InventoryService;
import com.phatle.wolf_calie.feature.inventory.InventoryTransactionType;
import com.phatle.wolf_calie.feature.inventory.ReferenceType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class InventoryListener {

    private static final Logger log = LoggerFactory.getLogger(InventoryListener.class);
    private final OrderRepository orderRepository;
    private final InventoryService inventoryService;

    public InventoryListener(OrderRepository orderRepository, InventoryService inventoryService) {
        this.orderRepository = orderRepository;
        this.inventoryService = inventoryService;
    }

    @EventListener
    public void handleOrderCreatedEvent(OrderCreatedEvent event) {
        log.info("Received OrderCreatedEvent for orderId: {}", event.orderId());
        
        Order order = orderRepository.findById(event.orderId())
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + event.orderId()));

        for (OrderItem item : order.getItems()) {
            if (item.getVariant() != null) {
                InventoryAdjustmentRequest request = new InventoryAdjustmentRequest();
                request.setVariantId(item.getVariant().getId());
                request.setQuantity(-item.getQuantity()); // Deduct stock
                request.setType(InventoryTransactionType.ORDER);
                request.setReferenceType(ReferenceType.ORDER);
                request.setReferenceId(order.getId());
                
                try {
                    inventoryService.adjustStock(request);
                    log.info("Deducted {} from variant {} for order {}", item.getQuantity(), item.getVariant().getId(), order.getId());
                } catch (Exception e) {
                    log.error("Failed to deduct stock for order {}: {}", order.getId(), e.getMessage());
                    // In a real robust system, we would need to handle this (e.g., compensate transaction, alert admin, retry, etc.)
                }
            }
        }
    }
}
