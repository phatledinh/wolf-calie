package com.phatle.wolf_calie.feature.product;

import com.phatle.wolf_calie.feature.product.dto.CreateProductRequest;
import com.phatle.wolf_calie.feature.product.dto.ProductResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class ProductControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ProductService productService;

    @Test
    @DisplayName("Should create product successfully and return 201 Created")
    void createProduct_validRequest_returns201() throws Exception {
        CreateProductRequest request = new CreateProductRequest(
                1L, null, "Test Product", "test-product", "Desc", "keyword", true, null, null);

        ProductResponse response = new ProductResponse(
                1L, 1L, 0L, "Test Product", "test-product", "Desc", "keyword", 0, true,
                Instant.now(), Instant.now(), List.of(), List.of(), List.of(), List.of()
        );

        when(productService.createProduct(any(CreateProductRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.name").value("Test Product"))
                .andExpect(jsonPath("$.statusCode").value(201));
    }

    @Test
    @DisplayName("Should return 400 when create product with invalid request")
    void createProduct_invalidRequest_returns400() throws Exception {
        // Missing categoryId and name
        CreateProductRequest request = new CreateProductRequest(
                null, null, "", "test-product", "Desc", "keyword", true, null, null);

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.statusCode").value(400));
    }

    @Test
    @DisplayName("Should return product by slug")
    void getProductBySlug_validSlug_returns200() throws Exception {
        ProductResponse response = new ProductResponse(
                1L, 1L, 0L, "Test Product", "test-product", "Desc", "keyword", 0, true,
                Instant.now(), Instant.now(), List.of(), List.of(), List.of(), List.of()
        );

        when(productService.getProductBySlug("test-product")).thenReturn(response);

        mockMvc.perform(get("/api/v1/products/test-product")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.slug").value("test-product"));
    }
}
