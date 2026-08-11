package com.phatle.wolf_calie.feature.inventory;

import com.phatle.wolf_calie.exception.ResourceNotFoundException;
import com.phatle.wolf_calie.feature.product.ProductVariant;
import com.phatle.wolf_calie.feature.product.ProductVariantRepository;
import com.phatle.wolf_calie.security.AuthenticationFacade;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceImplTest {

    @Mock
    private InventoryTransactionRepository transactionRepository;

    @Mock
    private ProductVariantRepository variantRepository;

    @Mock
    private AuthenticationFacade authenticationFacade;

    @InjectMocks
    private InventoryServiceImpl inventoryService;

    private ProductVariant variant;
    private InventoryAdjustmentRequest request;

    @BeforeEach
    void setUp() {
        variant = new ProductVariant();
        variant.setId(1L);
        variant.setStock(10);
        variant.setSku("SKU-1");

        request = new InventoryAdjustmentRequest();
        request.setVariantId(1L);
        request.setQuantity(5);
        request.setType(InventoryTransactionType.IMPORT);
    }

    @Test
    void adjustStock_Success() {
        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));
        when(authenticationFacade.getCurrentUserId()).thenReturn(100L);

        inventoryService.adjustStock(request);

        assertEquals(15, variant.getStock());
        verify(variantRepository).save(variant);

        ArgumentCaptor<InventoryTransaction> transactionCaptor = ArgumentCaptor.forClass(InventoryTransaction.class);
        verify(transactionRepository).save(transactionCaptor.capture());

        InventoryTransaction savedTx = transactionCaptor.getValue();
        assertEquals(1L, savedTx.getVariant().getId());
        assertEquals(InventoryTransactionType.IMPORT, savedTx.getType());
        assertEquals(5, savedTx.getQuantity());
        assertEquals(100L, savedTx.getCreatedBy().getId());
    }

    @Test
    void adjustStock_DeductionExceedsStock_ThrowsException() {
        request.setQuantity(-15);
        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            inventoryService.adjustStock(request);
        });

        assertTrue(exception.getMessage().contains("Deduction exceeds current stock"));
        verify(variantRepository, never()).save(any());
        verify(transactionRepository, never()).save(any());
    }

    @Test
    void adjustStock_VariantNotFound_ThrowsException() {
        when(variantRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> {
            inventoryService.adjustStock(request);
        });

        verify(variantRepository, never()).save(any());
        verify(transactionRepository, never()).save(any());
    }
}
