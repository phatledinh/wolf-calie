package com.phatle.wolf_calie.feature.product;

import com.phatle.wolf_calie.dto.ResultPaginationDTO;
import com.phatle.wolf_calie.exception.InvalidRequestException;
import com.phatle.wolf_calie.exception.ResourceNotFoundException;
import com.phatle.wolf_calie.feature.brand.Brand;
import com.phatle.wolf_calie.feature.brand.BrandRepository;
import com.phatle.wolf_calie.feature.category.Category;
import com.phatle.wolf_calie.feature.category.CategoryRepository;
import com.phatle.wolf_calie.feature.collection.Collection;
import com.phatle.wolf_calie.feature.collection.CollectionRepository;
import com.phatle.wolf_calie.feature.color.Color;
import com.phatle.wolf_calie.feature.color.ColorRepository;
import com.phatle.wolf_calie.feature.product.dto.*;
import com.phatle.wolf_calie.feature.size.Size;
import com.phatle.wolf_calie.feature.size.SizeRepository;
import com.phatle.wolf_calie.feature.tag.Tag;
import com.phatle.wolf_calie.feature.tag.TagRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductImageRepository productImageRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final CollectionRepository collectionRepository;
    private final TagRepository tagRepository;
    private final ColorRepository colorRepository;
    private final SizeRepository sizeRepository;

    public ProductServiceImpl(ProductRepository productRepository, ProductVariantRepository productVariantRepository,
                              ProductImageRepository productImageRepository, CategoryRepository categoryRepository,
                              BrandRepository brandRepository, CollectionRepository collectionRepository,
                              TagRepository tagRepository, ColorRepository colorRepository, SizeRepository sizeRepository) {
        this.productRepository = productRepository;
        this.productVariantRepository = productVariantRepository;
        this.productImageRepository = productImageRepository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.collectionRepository = collectionRepository;
        this.tagRepository = tagRepository;
        this.colorRepository = colorRepository;
        this.sizeRepository = sizeRepository;
    }

    @Override
    public ResultPaginationDTO getProducts(Specification<Product> spec, Pageable pageable) {
        Page<Product> page = productRepository.findAll(spec, pageable);
        Page<ProductResponse> responsePage = page.map(ProductResponse::fromEntity);
        return ResultPaginationDTO.fromPage(responsePage);
    }

    @Override
    public ProductResponse getProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "slug", slug));
        return ProductResponse.fromEntity(product);
    }

    @Override
    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        if (productRepository.existsBySlug(request.slug())) {
            throw new InvalidRequestException("Product slug already exists");
        }

        Product product = new Product();
        mapProductRequestToEntity(request, product);
        Product savedProduct = productRepository.save(product);
        return ProductResponse.fromEntity(savedProduct);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(long id, UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));

        if (!product.getSlug().equals(request.slug()) && productRepository.existsBySlug(request.slug())) {
            throw new InvalidRequestException("Product slug already exists");
        }

        mapProductRequestToEntity(request, product);
        return ProductResponse.fromEntity(productRepository.save(product));
    }

    @Override
    @Transactional
    public void deleteProduct(long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));
        productRepository.delete(product);
    }

    @Override
    @Transactional
    public ProductVariantResponse addVariant(long productId, CreateVariantRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));

        if (productVariantRepository.existsBySku(request.sku())) {
            throw new InvalidRequestException("Variant SKU already exists");
        }

        ProductVariant variant = new ProductVariant();
        variant.setSku(request.sku());
        variant.setPrice(request.price());
        variant.setSalePrice(request.salePrice());
        variant.setStock(request.stock() != null ? request.stock() : 0);

        if (request.colorId() != null) {
            Color color = colorRepository.findById(request.colorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Color", "id", request.colorId()));
            variant.setColor(color);
        }

        if (request.sizeId() != null) {
            Size size = sizeRepository.findById(request.sizeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Size", "id", request.sizeId()));
            variant.setSize(size);
        }

        product.addVariant(variant);
        productRepository.save(product);

        return ProductResponse.fromEntity(product).variants().stream()
                .filter(v -> v.sku().equals(request.sku()))
                .findFirst()
                .orElseThrow(() -> new InvalidRequestException("Variant creation failed"));
    }

    @Override
    @Transactional
    public ProductVariantResponse updateVariant(long productId, long variantId, UpdateVariantRequest request) {
        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", variantId));

        if (variant.getProduct().getId() != productId) {
            throw new InvalidRequestException("Variant does not belong to this product");
        }

        if (!variant.getSku().equals(request.sku()) && productVariantRepository.existsBySku(request.sku())) {
            throw new InvalidRequestException("Variant SKU already exists");
        }

        variant.setSku(request.sku());
        variant.setPrice(request.price());
        variant.setSalePrice(request.salePrice());
        if (request.stock() != null) {
            variant.setStock(request.stock());
        }

        if (request.colorId() != null) {
            if (variant.getColor() == null || variant.getColor().getId() != request.colorId()) {
                Color color = colorRepository.findById(request.colorId())
                        .orElseThrow(() -> new ResourceNotFoundException("Color", "id", request.colorId()));
                variant.setColor(color);
            }
        } else {
            variant.setColor(null);
        }

        if (request.sizeId() != null) {
            if (variant.getSize() == null || variant.getSize().getId() != request.sizeId()) {
                Size size = sizeRepository.findById(request.sizeId())
                        .orElseThrow(() -> new ResourceNotFoundException("Size", "id", request.sizeId()));
                variant.setSize(size);
            }
        } else {
            variant.setSize(null);
        }

        variant.setVersion(request.version());

        ProductVariant savedVariant = productVariantRepository.save(variant);
        return ProductVariantResponse.fromEntity(savedVariant);
    }

    @Override
    @Transactional
    public void deleteVariant(long productId, long variantId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));

        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", variantId));

        if (variant.getProduct().getId() != productId) {
            throw new InvalidRequestException("Variant does not belong to this product");
        }

        product.removeVariant(variant);
        productRepository.save(product);
    }

    @Override
    @Transactional
    public ProductImageResponse addImage(long productId, CreateImageRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));

        ProductImage image = new ProductImage();
        image.setImageUrl(request.imageUrl());
        image.setPrimary(request.isPrimary() != null ? request.isPrimary() : false);
        image.setSortOrder(request.sortOrder() != null ? request.sortOrder() : 0);

        if (request.variantId() != null) {
            ProductVariant variant = productVariantRepository.findById(request.variantId())
                    .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", request.variantId()));
            if (variant.getProduct().getId() != productId) {
                throw new InvalidRequestException("Variant does not belong to this product");
            }
            variant.addImage(image);
        } else {
            product.addImage(image);
        }

        productRepository.save(product);

        // This is a naive way to get the response. Normally we could save the image directly if cascading is setup or save the product.
        // Actually since we use CascadeType.ALL, saving the product will save the image. 
        // We will just return a placeholder or refetch from DB. But we need the generated ID.
        // Let's save the image directly if we want the ID immediately, or rely on cascade.
        // In JPA, persisting the parent will persist the children. However, finding the specific child just added is tricky without saving it explicitly if we want its ID.
        // Let's save the image explicitly through its repository to return it properly.
        image.setProduct(product);
        ProductImage savedImage = productImageRepository.save(image);
        return ProductImageResponse.fromEntity(savedImage);
    }

    @Override
    @Transactional
    public ProductImageResponse updateImage(long productId, long imageId, UpdateImageRequest request) {
        ProductImage image = productImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("ProductImage", "id", imageId));

        if (image.getProduct().getId() != productId) {
            throw new InvalidRequestException("Image does not belong to this product");
        }

        if (request.isPrimary() != null) {
            image.setPrimary(request.isPrimary());
        }
        if (request.sortOrder() != null) {
            image.setSortOrder(request.sortOrder());
        }

        if (request.variantId() != null) {
            ProductVariant variant = productVariantRepository.findById(request.variantId())
                    .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", "id", request.variantId()));
            if (variant.getProduct().getId() != productId) {
                throw new InvalidRequestException("Variant does not belong to this product");
            }
            image.setVariant(variant);
        }

        return ProductImageResponse.fromEntity(productImageRepository.save(image));
    }

    @Override
    @Transactional
    public void deleteImage(long productId, long imageId) {
        ProductImage image = productImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("ProductImage", "id", imageId));

        if (image.getProduct().getId() != productId) {
            throw new InvalidRequestException("Image does not belong to this product");
        }
        
        Product product = image.getProduct();
        if (image.getVariant() != null) {
            image.getVariant().removeImage(image);
        } else {
            product.removeImage(image);
        }
        
        productImageRepository.delete(image);
    }

    private void mapProductRequestToEntity(CreateProductRequest request, Product product) {
        product.setName(request.name());
        product.setSlug(request.slug());
        product.setDescription(request.description());
        product.setKeywords(request.keywords());
        if (request.isActive() != null) {
            product.setActive(request.isActive());
        }

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.categoryId()));
        product.setCategory(category);

        if (request.brandId() != null) {
            Brand brand = brandRepository.findById(request.brandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", request.brandId()));
            product.setBrand(brand);
        } else {
            product.setBrand(null);
        }

        updateProductCollectionsAndTags(request.collectionIds(), request.tagIds(), product);
    }

    private void mapProductRequestToEntity(UpdateProductRequest request, Product product) {
        product.setName(request.name());
        product.setSlug(request.slug());
        product.setDescription(request.description());
        product.setKeywords(request.keywords());
        if (request.isActive() != null) {
            product.setActive(request.isActive());
        }

        if (product.getCategory() == null || product.getCategory().getId() != request.categoryId()) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.categoryId()));
            product.setCategory(category);
        }

        if (request.brandId() != null) {
            if (product.getBrand() == null || product.getBrand().getId() != request.brandId()) {
                Brand brand = brandRepository.findById(request.brandId())
                        .orElseThrow(() -> new ResourceNotFoundException("Brand", "id", request.brandId()));
                product.setBrand(brand);
            }
        } else {
            product.setBrand(null);
        }

        updateProductCollectionsAndTags(request.collectionIds(), request.tagIds(), product);
    }

    private void updateProductCollectionsAndTags(List<Long> collectionIds, List<Long> tagIds, Product product) {
        if (collectionIds != null && !collectionIds.isEmpty()) {
            List<Collection> collections = collectionRepository.findAllById(collectionIds);
            if (collections.size() != collectionIds.size()) {
                throw new InvalidRequestException("Some Collection IDs are invalid");
            }
            product.setCollections(collections);
        } else {
            product.setCollections(new ArrayList<>());
        }

        if (tagIds != null && !tagIds.isEmpty()) {
            List<Tag> tags = tagRepository.findAllById(tagIds);
            if (tags.size() != tagIds.size()) {
                throw new InvalidRequestException("Some Tag IDs are invalid");
            }
            product.setTags(tags);
        } else {
            product.setTags(new ArrayList<>());
        }
    }
}
