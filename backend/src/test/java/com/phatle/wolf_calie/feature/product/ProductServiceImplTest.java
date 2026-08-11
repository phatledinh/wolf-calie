package com.phatle.wolf_calie.feature.product;

import com.phatle.wolf_calie.exception.InvalidRequestException;
import com.phatle.wolf_calie.exception.ResourceNotFoundException;
import com.phatle.wolf_calie.feature.brand.Brand;
import com.phatle.wolf_calie.feature.brand.BrandRepository;
import com.phatle.wolf_calie.feature.category.Category;
import com.phatle.wolf_calie.feature.category.CategoryRepository;
import com.phatle.wolf_calie.feature.collection.CollectionRepository;
import com.phatle.wolf_calie.feature.color.ColorRepository;
import com.phatle.wolf_calie.feature.product.dto.CreateProductRequest;
import com.phatle.wolf_calie.feature.product.dto.ProductResponse;
import com.phatle.wolf_calie.feature.size.SizeRepository;
import com.phatle.wolf_calie.feature.tag.TagRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    @Mock
    private ProductRepository productRepository;
    @Mock
    private ProductVariantRepository productVariantRepository;
    @Mock
    private ProductImageRepository productImageRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private BrandRepository brandRepository;
    @Mock
    private CollectionRepository collectionRepository;
    @Mock
    private TagRepository tagRepository;
    @Mock
    private ColorRepository colorRepository;
    @Mock
    private SizeRepository sizeRepository;

    @InjectMocks
    private ProductServiceImpl productService;

    @Test
    @DisplayName("Should throw InvalidRequestException when creating product with existing slug")
    void createProduct_slugExists_throwsException() {
        CreateProductRequest request = new CreateProductRequest(
                1L, null, "Test Product", "test-product", null, null, true, null, null);

        when(productRepository.existsBySlug("test-product")).thenReturn(true);

        assertThrows(InvalidRequestException.class, () -> productService.createProduct(request));
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("Should create product successfully")
    void createProduct_validData_returnsProductResponse() {
        CreateProductRequest request = new CreateProductRequest(
                1L, 2L, "Test Product", "test-product", "Desc", "keyword", true, null, null);

        Category category = new Category();
        category.setId(1L);

        Brand brand = new Brand();
        brand.setId(2L);

        when(productRepository.existsBySlug("test-product")).thenReturn(false);
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(brandRepository.findById(2L)).thenReturn(Optional.of(brand));

        Product savedProduct = new Product();
        savedProduct.setId(10L);
        savedProduct.setName("Test Product");
        savedProduct.setSlug("test-product");
        savedProduct.setCategory(category);
        savedProduct.setBrand(brand);

        when(productRepository.save(any(Product.class))).thenReturn(savedProduct);

        ProductResponse response = productService.createProduct(request);

        assertNotNull(response);
        assertEquals(10L, response.id());
        assertEquals("Test Product", response.name());
        assertEquals("test-product", response.slug());
        assertEquals(1L, response.categoryId());
        assertEquals(2L, response.brandId());
        
        verify(productRepository).save(any(Product.class));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when getProductBySlug not found")
    void getProductBySlug_notFound_throwsException() {
        when(productRepository.findBySlug("unknown-slug")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> productService.getProductBySlug("unknown-slug"));
    }

    @Test
    @DisplayName("Should delete product successfully")
    void deleteProduct_existingId_deletesProduct() {
        Product product = new Product();
        product.setId(1L);

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        doNothing().when(productRepository).delete(product);

        assertDoesNotThrow(() -> productService.deleteProduct(1L));
        verify(productRepository).delete(product);
    }
}
