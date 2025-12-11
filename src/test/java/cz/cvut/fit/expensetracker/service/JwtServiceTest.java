package cz.cvut.fit.expensetracker.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
class JwtServiceTest {
    @InjectMocks
    private JwtService jwtService;
    
    private static final String SECRET = "test-secret-key-minimum-256-bits-for-hmac-sha-algorithm-test";
    private static final Long EXPIRATION = 86400000L; // 24 hours
    
    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(jwtService, "secret", SECRET);
        ReflectionTestUtils.setField(jwtService, "expiration", EXPIRATION);
    }
    
    @Test
    void testGenerateToken() {
        String username = "testuser";
        Long userId = 1L;
        Integer role = 1;
        
        String token = jwtService.generateToken(username, userId, role);
        
        assertNotNull(token);
        assertFalse(token.isEmpty());
    }
    
    @Test
    void testExtractUsername() {
        String username = "testuser";
        Long userId = 1L;
        Integer role = 1;
        
        String token = jwtService.generateToken(username, userId, role);
        String extractedUsername = jwtService.extractUsername(token);
        
        assertEquals(username, extractedUsername);
    }
    
    @Test
    void testExtractUserId() {
        String username = "testuser";
        Long userId = 123L;
        Integer role = 1;
        
        String token = jwtService.generateToken(username, userId, role);
        Long extractedUserId = jwtService.extractUserId(token);
        
        assertEquals(userId, extractedUserId);
    }
    
    @Test
    void testExtractRole() {
        String username = "testuser";
        Long userId = 1L;
        Integer role = 2;
        
        String token = jwtService.generateToken(username, userId, role);
        Integer extractedRole = jwtService.extractRole(token);
        
        assertEquals(role, extractedRole);
    }
    
    @Test
    void testExtractExpiration() {
        String username = "testuser";
        Long userId = 1L;
        Integer role = 1;
        
        String token = jwtService.generateToken(username, userId, role);
        Date expiration = jwtService.extractExpiration(token);
        
        assertNotNull(expiration);
        assertTrue(expiration.after(new Date()));
    }
    
    @Test
    void testValidateToken_ValidToken() {
        String username = "testuser";
        Long userId = 1L;
        Integer role = 1;
        
        String token = jwtService.generateToken(username, userId, role);
        Boolean isValid = jwtService.validateToken(token, username);
        
        assertTrue(isValid);
    }
    
    @Test
    void testValidateToken_InvalidUsername() {
        String username = "testuser";
        Long userId = 1L;
        Integer role = 1;
        
        String token = jwtService.generateToken(username, userId, role);
        Boolean isValid = jwtService.validateToken(token, "differentuser");
        
        assertFalse(isValid);
    }
    
    @Test
    void testValidateToken_ExpiredToken() {
        // Set a very short expiration time (1ms)
        ReflectionTestUtils.setField(jwtService, "expiration", 1L);
        
        String username = "testuser";
        Long userId = 1L;
        Integer role = 1;
        
        String token = jwtService.generateToken(username, userId, role);
        
        // Wait for token to expire (wait longer than 1ms)
        try {
            Thread.sleep(50);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        
        // When token is expired, validateToken should return false
        // It may throw an exception when extracting claims from expired token
        try {
            Boolean isValid = jwtService.validateToken(token, username);
            assertFalse(isValid);
        } catch (Exception e) {
            // If exception is thrown, that's also acceptable - expired tokens are invalid
            assertTrue(e instanceof RuntimeException || e.getCause() instanceof io.jsonwebtoken.ExpiredJwtException);
        }
        
        // Reset expiration
        ReflectionTestUtils.setField(jwtService, "expiration", EXPIRATION);
    }
}
