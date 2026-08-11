package com.phatle.wolf_calie.feature.cart;

import tools.jackson.databind.ObjectMapper;
import com.phatle.wolf_calie.feature.product.Product;
import com.phatle.wolf_calie.feature.product.ProductRepository;
import com.phatle.wolf_calie.feature.product.ProductVariant;
import com.phatle.wolf_calie.feature.product.ProductVariantRepository;
import com.phatle.wolf_calie.feature.user.User;
import com.phatle.wolf_calie.feature.user.UserRepository;
import com.phatle.wolf_calie.feature.user.UserStatus;
import com.phatle.wolf_calie.feature.category.Category;
import com.phatle.wolf_calie.feature.category.CategoryRepository;
import com.phatle.wolf_calie.security.AuthenticationFacade;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CartControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductVariantRepository variantRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @MockitoBean
    private AuthenticationFacade authenticationFacade;

    private User savedUser;
    private ProductVariant savedVariant;

    @BeforeEach
    void setUp() {
        User user = new User();
        user.setEmail("user-cart@test.com");
        user.setPassword("password");
        user.setName("Cart User");
        user.setStatus(UserStatus.ACTIVE);
        savedUser = userRepository.save(user);

        Category category = new Category();
        category.setName("Cart Category");
        category.setSlug("cart-category");
        Category savedCategory = categoryRepository.save(category);

        Product product = new Product();
        product.setName("Cart Product");
        product.setSlug("cart-product");
        product.setCategory(savedCategory);
        Product savedProduct = productRepository.save(product);

        ProductVariant variant = new ProductVariant();
        variant.setProduct(savedProduct);
        variant.setPrice(new BigDecimal("100.00"));
        variant.setStock(50);
        variant.setSku("CART-SKU-1");
        savedVariant = variantRepository.save(variant);
    }

    @Test
    @WithMockUser(roles = "USER")
    void addItemToCart_Success() throws Exception {
        when(authenticationFacade.getCurrentUserId()).thenReturn(savedUser.getId());

        CartItemRequest request = new CartItemRequest();
        request.setVariantId(savedVariant.getId());
        request.setQuantity(2);

        mockMvc.perform(post("/api/v1/cart/items")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statusCode").value(200))
                .andExpect(jsonPath("$.data.items[0].quantity").value(2))
                .andExpect(jsonPath("$.data.subtotal").value(200.00));
    }
}
