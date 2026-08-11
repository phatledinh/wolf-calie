package com.phatle.wolf_calie.feature.inventory;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface InventoryService {
    void adjustStock(InventoryAdjustmentRequest request);
    Page<InventoryTransactionResponse> getTransactions(Pageable pageable);
}
