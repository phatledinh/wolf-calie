package com.phatle.wolf_calie.feature.order;

import tools.jackson.databind.ObjectMapper;
import com.phatle.wolf_calie.feature.cart.Cart;
import com.phatle.wolf_calie.feature.cart.CartItem;
import com.phatle.wolf_calie.feature.cart.CartRepository;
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
import java.util.HashSet;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class OrderControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartRepository cartRepository;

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
    private Cart savedCart;

    @BeforeEach
    void setUp() {
        User user = new User();
        user.setEmail("order-test@test.com");
        user.setPassword("password");
        user.setName("Order User");
        user.setStatus(UserStatus.ACTIVE);
        savedUser = userRepository.save(user);

        Category category = new Category();
        category.setName("Order Category");
        category.setSlug("order-category");
        Category savedCategory = categoryRepository.save(category);

        Product product = new Product();
        product.setName("Order Product");
        product.setSlug("order-product");
        product.setCategory(savedCategory);
        Product savedProduct = productRepository.save(product);

        ProductVariant variant = new ProductVariant();
        variant.setProduct(savedProduct);
        variant.setPrice(new BigDecimal("100000.00"));
        variant.setStock(50);
        variant.setSku("ORDER-SKU-1");
        savedVariant = variantRepository.save(variant);

        Cart cart = new Cart(savedUser);
        CartItem item = new CartItem(cart, savedVariant, 2);
        item.setSelected(true);
        cart.getItems().add(item);
        savedCart = cartRepository.save(cart);
    }

    @Test
    @WithMockUser(roles = "USER")
    void checkout_Success() throws Exception {
        when(authenticationFacade.getCurrentUserId()).thenReturn(savedUser.getId());

        OrderCheckoutRequest request = new OrderCheckoutRequest();
        request.setReceiverName("Phat Le");
        request.setReceiverPhone("0901234567");
        request.setProvinceId("79");
        request.setDistrictId("760");
        request.setWardId("26734");
        request.setStreetAddress("123 Vo Van Tan");
        request.setPaymentMethod(PaymentMethod.COD);

        mockMvc.perform(post("/api/v1/orders/checkout")
                .header("Idempotency-Key", "checkout-req-1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.statusCode").value(200))
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andExpect(jsonPath("$.data.items[0].quantity").value(2))
                .andExpect(jsonPath("$.data.totalAmount").value(230000.00)); // 200,000 + 30,000 (shipping fee)
    }
}
