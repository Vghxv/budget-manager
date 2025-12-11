package cz.cvut.fit.expensetracker.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.context.TestPropertySource;
import org.springframework.web.cors.CorsConfigurationSource;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@TestPropertySource(locations = "classpath:application-test.properties", properties = {
    "cors.allowed-origins=http://localhost:3000,http://localhost:8080",
    "jwt.secret=test-secret-key-that-is-at-least-256-bits-long-for-hmac-sha-algorithm",
    "jwt.expiration=86400000"
})
class SecurityConfigTest {
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private SecurityFilterChain securityFilterChain;
    
    @Autowired
    private CorsConfigurationSource corsConfigurationSource;
    
    @Test
    void testPasswordEncoderBean() {
        assertNotNull(passwordEncoder);
        
        String rawPassword = "testPassword123";
        String encoded = passwordEncoder.encode(rawPassword);
        
        assertNotNull(encoded);
        assertNotEquals(rawPassword, encoded);
        assertTrue(passwordEncoder.matches(rawPassword, encoded));
    }
    
    @Test
    void testSecurityFilterChainBean() {
        assertNotNull(securityFilterChain);
    }
    
    @Test
    void testCorsConfigurationSourceBean() {
        assertNotNull(corsConfigurationSource);
    }
}
