package com.phatle.wolf_calie.feature.product.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record UpdateVariantRequest(
        Long colorId,
        Long sizeId,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than zero")
        BigDecimal price,

        @DecimalMin(value = "0.0", inclusive = true, message = "Sale price must be positive")
        BigDecimal salePrice,

        @Min(value = 0, message = "Stock cannot be negative")
        Integer stock,

        @NotBlank(message = "SKU is required")
        @Size(max = 100, message = "SKU must be less than 100 characters")
        String sku,
        
        @NotNull(message = "Version is required for optimistic locking")
        Integer version
) {
}
