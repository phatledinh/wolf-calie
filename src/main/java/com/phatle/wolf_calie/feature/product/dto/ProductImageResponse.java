package com.phatle.wolf_calie.feature.product.dto;

import com.phatle.wolf_calie.feature.product.ProductImage;

public record ProductImageResponse(
        long id,
        long variantId,
        String imageUrl,
        boolean isPrimary,
        int sortOrder
) {
    public static ProductImageResponse fromEntity(ProductImage image) {
        return new ProductImageResponse(
                image.getId(),
                image.getVariant() != null ? image.getVariant().getId() : 0,
                image.getImageUrl(),
                image.isPrimary(),
                image.getSortOrder()
        );
    }
}
