package cz.cvut.fit.expensetracker.security;

import cz.cvut.fit.expensetracker.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.context.SecurityContextHolder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class JwtAuthenticationFilterTest {
    @Mock
    private JwtService jwtService;
    
    @Mock
    private HttpServletRequest request;
    
    @Mock
    private HttpServletResponse response;
    
    @Mock
    private FilterChain filterChain;
    
    @InjectMocks
    private JwtAuthenticationFilter jwtAuthenticationFilter;
    
    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();
    }
    
    @Test
    void testDoFilterInternal_NoAuthorizationHeader() throws Exception {
        when(request.getHeader("Authorization")).thenReturn(null);
        
        jwtAuthenticationFilter.doFilterInternal(request, response, filterChain);
        
        verify(filterChain).doFilter(request, response);
        assertNull(SecurityContextHolder.getContext().getAuthentication());
        assertNotNull(SecurityContextHolder.getContext());
    }
    
    @Test
    void testDoFilterInternal_InvalidAuthorizationHeader() throws Exception {
        when(request.getHeader("Authorization")).thenReturn("Invalid");
        
        jwtAuthenticationFilter.doFilterInternal(request, response, filterChain);
        
        verify(filterChain).doFilter(request, response);
        assertNull(SecurityContextHolder.getContext().getAuthentication());
        assertNotNull(SecurityContextHolder.getContext());
    }
    
    @Test
    void testDoFilterInternal_ValidToken() throws Exception {
        String token = "valid.jwt.token";
        String authHeader = "Bearer " + token;
        String username = "testuser";
        Long userId = 1L;
        Integer role = 1;
        
        when(request.getHeader("Authorization")).thenReturn(authHeader);
        when(jwtService.extractUsername(token)).thenReturn(username);
        when(jwtService.extractUserId(token)).thenReturn(userId);
        when(jwtService.extractRole(token)).thenReturn(role);
        when(jwtService.validateToken(token, username)).thenReturn(true);
        
        jwtAuthenticationFilter.doFilterInternal(request, response, filterChain);
        
        verify(filterChain).doFilter(request, response);
        assertNotNull(SecurityContextHolder.getContext());
        assertNotNull(SecurityContextHolder.getContext().getAuthentication());
        assertNotNull(username);
        assertNotNull(userId);
        assertNotNull(role);
    }
    
    @Test
    void testDoFilterInternal_InvalidToken() throws Exception {
        String token = "invalid.jwt.token";
        String authHeader = "Bearer " + token;
        String username = "testuser";
        
        when(request.getHeader("Authorization")).thenReturn(authHeader);
        when(jwtService.extractUsername(token)).thenReturn(username);
        when(jwtService.extractUserId(token)).thenReturn(1L);
        when(jwtService.extractRole(token)).thenReturn(1);
        when(jwtService.validateToken(token, username)).thenReturn(false);
        
        jwtAuthenticationFilter.doFilterInternal(request, response, filterChain);
        
        verify(filterChain).doFilter(request, response);
        assertNotNull(SecurityContextHolder.getContext());
        assertNull(SecurityContextHolder.getContext().getAuthentication());
        assertNotNull(username);
    }
    
    @Test
    void testDoFilterInternal_TokenException() throws Exception {
        String token = "invalid.jwt.token";
        String authHeader = "Bearer " + token;
        
        when(request.getHeader("Authorization")).thenReturn(authHeader);
        when(jwtService.extractUsername(token)).thenThrow(new RuntimeException("Invalid token"));
        
        jwtAuthenticationFilter.doFilterInternal(request, response, filterChain);
        
        verify(filterChain).doFilter(request, response);
        assertNotNull(SecurityContextHolder.getContext());
        assertNull(SecurityContextHolder.getContext().getAuthentication());
    }
    
    @Test
    void testDoFilterInternal_NullUsername() throws Exception {
        String token = "valid.jwt.token";
        String authHeader = "Bearer " + token;
        
        when(request.getHeader("Authorization")).thenReturn(authHeader);
        when(jwtService.extractUsername(token)).thenReturn(null);
        
        jwtAuthenticationFilter.doFilterInternal(request, response, filterChain);
        
        verify(filterChain).doFilter(request, response);
        assertNotNull(SecurityContextHolder.getContext());
        assertNull(SecurityContextHolder.getContext().getAuthentication());
    }
    
    @Test
    void testDoFilterInternal_AlreadyAuthenticated() throws Exception {
        String token = "valid.jwt.token";
        String authHeader = "Bearer " + token;
        String username = "testuser";
        
        // Set up existing authentication
        org.springframework.security.authentication.UsernamePasswordAuthenticationToken existingAuth =
                new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                        "existing", null, null);
        SecurityContextHolder.getContext().setAuthentication(existingAuth);
        
        when(request.getHeader("Authorization")).thenReturn(authHeader);
        when(jwtService.extractUsername(token)).thenReturn(username);
        when(jwtService.extractUserId(token)).thenReturn(1L);
        when(jwtService.extractRole(token)).thenReturn(1);
        // Note: validateToken is not called when authentication already exists
        // because the filter checks if authentication is null first
        
        jwtAuthenticationFilter.doFilterInternal(request, response, filterChain);
        
        verify(filterChain).doFilter(request, response);
        // Should not override existing authentication - the filter checks if authentication is null
        // Since we set it, it should remain as the existing one
        assertNotNull(SecurityContextHolder.getContext());
        assertNotNull(SecurityContextHolder.getContext().getAuthentication());
        // The existing authentication should still be there (not replaced)
        assertNotNull(SecurityContextHolder.getContext().getAuthentication().getPrincipal());
        assertEquals("existing", SecurityContextHolder.getContext().getAuthentication().getPrincipal());
        // Verify validateToken was not called since authentication already exists
        verify(jwtService, never()).validateToken(anyString(), anyString());
    }
}
