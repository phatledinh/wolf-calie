package com.phatle.wolf_calie.feature.product.dto;

import com.phatle.wolf_calie.feature.product.Product;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

public record ProductResponse(
        long id,
        long categoryId,
        long brandId,
        String name,
        String slug,
        String description,
        String keywords,
        int searchCount,
        boolean isActive,
        Instant createdAt,
        Instant updatedAt,
        List<ProductVariantResponse> variants,
        List<ProductImageResponse> images,
        List<Long> collectionIds,
        List<Long> tagIds
) {
    public static ProductResponse fromEntity(Product product) {
        List<ProductVariantResponse> variantResponses = product.getVariants() != null ?
                product.getVariants().stream().map(ProductVariantResponse::fromEntity).collect(Collectors.toList()) :
                List.of();
                
        List<ProductImageResponse> imageResponses = product.getImages() != null ?
                product.getImages().stream().map(ProductImageResponse::fromEntity).collect(Collectors.toList()) :
                List.of();
                
        List<Long> collectionIds = product.getCollections() != null ?
                product.getCollections().stream().map(c -> c.getId()).collect(Collectors.toList()) :
                List.of();
                
        List<Long> tagIds = product.getTags() != null ?
                product.getTags().stream().map(t -> t.getId()).collect(Collectors.toList()) :
                List.of();

        return new ProductResponse(
                product.getId(),
                product.getCategory() != null ? product.getCategory().getId() : 0,
                product.getBrand() != null ? product.getBrand().getId() : 0,
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getKeywords(),
                product.getSearchCount(),
                product.isActive(),
                product.getCreatedAt(),
                product.getUpdatedAt(),
                variantResponses,
                imageResponses,
                collectionIds,
                tagIds
        );
    }
}
