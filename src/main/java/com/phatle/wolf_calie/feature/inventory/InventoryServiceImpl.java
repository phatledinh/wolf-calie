package com.phatle.wolf_calie.feature.inventory;

import com.phatle.wolf_calie.exception.ResourceNotFoundException;
import com.phatle.wolf_calie.feature.product.ProductVariant;
import com.phatle.wolf_calie.feature.product.ProductVariantRepository;
import com.phatle.wolf_calie.feature.user.User;
import com.phatle.wolf_calie.security.AuthenticationFacade;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventoryServiceImpl implements InventoryService {

    private final InventoryTransactionRepository transactionRepository;
    private final ProductVariantRepository variantRepository;
    private final AuthenticationFacade authenticationFacade;

    public InventoryServiceImpl(
            InventoryTransactionRepository transactionRepository,
            ProductVariantRepository variantRepository,
            AuthenticationFacade authenticationFacade) {
        this.transactionRepository = transactionRepository;
        this.variantRepository = variantRepository;
        this.authenticationFacade = authenticationFacade;
    }

    @Override
    @Transactional
    public void adjustStock(InventoryAdjustmentRequest request) {
        ProductVariant variant = variantRepository.findById(request.getVariantId())
                .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", request.getVariantId()));

        int newStock = variant.getStock() + request.getQuantity();
        if (newStock < 0) {
            throw new IllegalArgumentException("Deduction exceeds current stock. Available: " + variant.getStock());
        }

        variant.setStock(newStock);
        variantRepository.save(variant);

        InventoryTransaction transaction = new InventoryTransaction();
        transaction.setVariant(variant);
        transaction.setType(request.getType());
        transaction.setQuantity(request.getQuantity());
        transaction.setReferenceType(request.getReferenceType());
        transaction.setReferenceId(request.getReferenceId());

        User currentUser = new User();
        currentUser.setId(authenticationFacade.getCurrentUserId());
        transaction.setCreatedBy(currentUser);

        transactionRepository.save(transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<InventoryTransactionResponse> getTransactions(Pageable pageable) {
        return transactionRepository.findAll(pageable).map(this::mapToResponse);
    }

    private InventoryTransactionResponse mapToResponse(InventoryTransaction transaction) {
        InventoryTransactionResponse response = new InventoryTransactionResponse();
        response.setId(transaction.getId());
        response.setVariantId(transaction.getVariant().getId());
        response.setVariantName(transaction.getVariant().getProduct().getName() + " - " + 
                (transaction.getVariant().getColor() != null ? transaction.getVariant().getColor().getName() : "") + " - " + 
                (transaction.getVariant().getSize() != null ? transaction.getVariant().getSize().getName() : ""));
        response.setSku(transaction.getVariant().getSku());
        response.setType(transaction.getType());
        response.setQuantity(transaction.getQuantity());
        response.setReferenceType(transaction.getReferenceType());
        response.setReferenceId(transaction.getReferenceId());
        if (transaction.getCreatedBy() != null) {
            response.setCreatedById(transaction.getCreatedBy().getId());
            response.setCreatedByName(transaction.getCreatedBy().getName());
        }
        response.setCreatedAt(transaction.getCreatedAt());
        return response;
    }
}
