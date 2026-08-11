package com.phatle.wolf_calie.feature.product.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreateProductRequest(
        @NotNull(message = "Category ID is required")
        @Positive(message = "Category ID must be positive")
        Long categoryId,

        Long brandId,

        @NotBlank(message = "Product name is required")
        @Size(max = 255, message = "Name must be less than 255 characters")
        String name,

        @NotBlank(message = "Product slug is required")
        @Size(max = 255, message = "Slug must be less than 255 characters")
        String slug,

        String description,

        @Size(max = 500, message = "Keywords must be less than 500 characters")
        String keywords,

        Boolean isActive,

        List<Long> collectionIds,

        List<Long> tagIds
) {
}
