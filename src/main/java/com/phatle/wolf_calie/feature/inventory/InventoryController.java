package com.phatle.wolf_calie.feature.inventory;

import com.phatle.wolf_calie.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/inventory")
@Tag(name = "Inventory", description = "Inventory Management APIs")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @PostMapping("/adjust")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Adjust stock", description = "Manually adjust product variant stock")
    public ResponseEntity<ApiResponse<Void>> adjustStock(@Valid @RequestBody InventoryAdjustmentRequest request) {
        inventoryService.adjustStock(request);
        return ResponseEntity.ok(ApiResponse.success("Điều chỉnh tồn kho thành công", null));
    }

    @GetMapping("/transactions")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Get inventory transactions", description = "Get list of inventory transactions with pagination")
    public ResponseEntity<ApiResponse<Page<InventoryTransactionResponse>>> getTransactions(Pageable pageable) {
        Page<InventoryTransactionResponse> responses = inventoryService.getTransactions(pageable);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách giao dịch thành công", responses));
    }
}
