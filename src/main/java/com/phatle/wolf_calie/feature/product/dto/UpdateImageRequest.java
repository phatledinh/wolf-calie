package com.phatle.wolf_calie.feature.product.dto;

public record UpdateImageRequest(
        Long variantId,
        Boolean isPrimary,
        Integer sortOrder
) {
}
