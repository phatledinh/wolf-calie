package com.phatle.wolf_calie.feature.product;

import com.phatle.wolf_calie.dto.ResultPaginationDTO;
import com.phatle.wolf_calie.feature.product.dto.*;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

public interface ProductService {
    ResultPaginationDTO getProducts(Specification<Product> spec, Pageable pageable);
    ProductResponse getProductBySlug(String slug);
    ProductResponse createProduct(CreateProductRequest request);
    ProductResponse updateProduct(long id, UpdateProductRequest request);
    void deleteProduct(long id);

    ProductVariantResponse addVariant(long productId, CreateVariantRequest request);
    ProductVariantResponse updateVariant(long productId, long variantId, UpdateVariantRequest request);
    void deleteVariant(long productId, long variantId);

    ProductImageResponse addImage(long productId, CreateImageRequest request);
    ProductImageResponse updateImage(long productId, long imageId, UpdateImageRequest request);
    void deleteImage(long productId, long imageId);
}
