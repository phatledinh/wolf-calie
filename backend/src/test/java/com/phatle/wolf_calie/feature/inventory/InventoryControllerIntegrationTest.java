package com.phatle.wolf_calie.feature.inventory;

import tools.jackson.databind.ObjectMapper;
import com.phatle.wolf_calie.feature.user.User;
import com.phatle.wolf_calie.feature.user.UserRepository;
import com.phatle.wolf_calie.feature.user.UserStatus;
import com.phatle.wolf_calie.feature.product.ProductVariant;
import com.phatle.wolf_calie.feature.product.ProductVariantRepository;
import com.phatle.wolf_calie.feature.product.Product;
import com.phatle.wolf_calie.feature.product.ProductRepository;
import com.phatle.wolf_calie.feature.category.Category;
import com.phatle.wolf_calie.feature.category.CategoryRepository;
import com.phatle.wolf_calie.security.AuthenticationFacade;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class InventoryControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductVariantRepository variantRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @MockitoBean
    private AuthenticationFacade authenticationFacade;

    private ProductVariant savedVariant;
    private User savedUser;

    @BeforeEach
    void setUp() {
        User user = new User();
        user.setEmail("admin-inv@test.com");
        user.setPassword("password");
        user.setName("Admin User");
        user.setStatus(UserStatus.ACTIVE);
        savedUser = userRepository.save(user);

        Category category = new Category();
        category.setName("Test Category");
        category.setSlug("test-category-inv");
        category = categoryRepository.save(category);

        Product product = new Product();
        product.setName("Test Product");
        product.setSlug("test-product-inv");
        product.setCategory(category);
        product = productRepository.save(product);

        ProductVariant variant = new ProductVariant();
        variant.setProduct(product);
        variant.setSku("TEST-SKU-INV");
        variant.setPrice(BigDecimal.valueOf(100));
        variant.setStock(20);
        savedVariant = variantRepository.save(variant);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adjustStock_Success() throws Exception {
        when(authenticationFacade.getCurrentUserId()).thenReturn(savedUser.getId());

        InventoryAdjustmentRequest request = new InventoryAdjustmentRequest();
        request.setVariantId(savedVariant.getId());
        request.setQuantity(5);
        request.setType(InventoryTransactionType.IMPORT);

        mockMvc.perform(post("/api/v1/inventory/adjust")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statusCode").value(200));
    }

    @Test
    @WithMockUser(roles = "USER")
    void adjustStock_Forbidden() throws Exception {
        InventoryAdjustmentRequest request = new InventoryAdjustmentRequest();
        request.setVariantId(savedVariant.getId());
        request.setQuantity(5);
        request.setType(InventoryTransactionType.IMPORT);

        mockMvc.perform(post("/api/v1/inventory/adjust")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void getTransactions_Success() throws Exception {
        when(authenticationFacade.getCurrentUserId()).thenReturn(savedUser.getId());

        InventoryAdjustmentRequest request = new InventoryAdjustmentRequest();
        request.setVariantId(savedVariant.getId());
        request.setQuantity(5);
        request.setType(InventoryTransactionType.IMPORT);

        // Adjust stock to create a transaction
        mockMvc.perform(post("/api/v1/inventory/adjust")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());

        // Get transactions
        mockMvc.perform(get("/api/v1/inventory/transactions?page=0&size=10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statusCode").value(200))
                .andExpect(jsonPath("$.data.content").isArray())
                .andExpect(jsonPath("$.data.content[0].quantity").value(5));
    }
}
