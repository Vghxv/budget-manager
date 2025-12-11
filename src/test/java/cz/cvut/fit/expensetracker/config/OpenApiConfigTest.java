package cz.cvut.fit.expensetracker.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OpenApiConfigTest {
    @Test
    void testOpenApiConfigClassExists() {
        // Test that the class can be instantiated and loaded
        assertNotNull(OpenApiConfig.class);
        
        // Verify annotations are present
        assertTrue(OpenApiConfig.class.isAnnotationPresent(org.springframework.context.annotation.Configuration.class));
        assertTrue(OpenApiConfig.class.isAnnotationPresent(io.swagger.v3.oas.annotations.OpenAPIDefinition.class));
        assertTrue(OpenApiConfig.class.isAnnotationPresent(io.swagger.v3.oas.annotations.security.SecurityScheme.class));
    }
}
