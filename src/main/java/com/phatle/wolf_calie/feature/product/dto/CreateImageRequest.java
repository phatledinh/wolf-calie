package com.phatle.wolf_calie.feature.product.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateImageRequest(
        Long variantId,
        
        @NotBlank(message = "Image URL is required")
        String imageUrl,
        
        Boolean isPrimary,
        Integer sortOrder
) {
}
