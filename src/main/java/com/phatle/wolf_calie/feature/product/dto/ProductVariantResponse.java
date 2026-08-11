package com.phatle.wolf_calie.feature.product.dto;

import com.phatle.wolf_calie.feature.product.ProductVariant;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

public record ProductVariantResponse(
        long id,
        ColorInfo colorId,
        SizeInfo sizeId,
        BigDecimal price,
        BigDecimal salePrice,
        int stock,
        String sku,
        int version,
        List<ProductImageResponse> images
) {
    public record ColorInfo(long _id, String name, String hex) {}
    public record SizeInfo(long _id, String name) {}

    public static ProductVariantResponse fromEntity(ProductVariant variant) {
        List<ProductImageResponse> imageResponses = variant.getImages() != null ? 
                variant.getImages().stream().map(ProductImageResponse::fromEntity).collect(Collectors.toList()) : 
                List.of();
                
        return new ProductVariantResponse(
                variant.getId(),
                variant.getColor() != null ? new ColorInfo(variant.getColor().getId(), variant.getColor().getName(), variant.getColor().getHexCode()) : null,
                variant.getSize() != null ? new SizeInfo(variant.getSize().getId(), variant.getSize().getName()) : null,
                variant.getPrice(),
                variant.getSalePrice(),
                variant.getStock(),
                variant.getSku(),
                variant.getVersion(),
                imageResponses
        );
    }
}
