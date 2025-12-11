package cz.cvut.fit.expensetracker.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class UserPrincipalTest {
    @Test
    void testUserPrincipalCreation() {
        Long userId = 1L;
        String username = "testuser";
        Integer role = 2;
        
        UserPrincipal principal = new UserPrincipal(userId, username, role);
        
        assertEquals(userId, principal.getUserId());
        assertEquals(username, principal.getUsername());
        assertEquals(role, principal.getRole());
    }
    
    @Test
    void testUserPrincipalWithNullValues() {
        UserPrincipal principal = new UserPrincipal(null, null, null);
        
        assertNull(principal.getUserId());
        assertNull(principal.getUsername());
        assertNull(principal.getRole());
    }
    
    @Test
    void testUserPrincipalEquality() {
        UserPrincipal principal1 = new UserPrincipal(1L, "user", 2);
        UserPrincipal principal2 = new UserPrincipal(1L, "user", 2);
        
        // Test that equals works (Lombok @Data generates equals)
        assertEquals(principal1, principal2);
        assertEquals(principal1.hashCode(), principal2.hashCode());
    }
    
    @Test
    void testUserPrincipalToString() {
        UserPrincipal principal = new UserPrincipal(1L, "testuser", 2);
        String toString = principal.toString();
        
        assertNotNull(toString);
        assertTrue(toString.contains("testuser"));
    }
}
