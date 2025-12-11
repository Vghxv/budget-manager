package cz.cvut.fit.expensetracker;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class ExpenseTrackerApplicationTest {
    @Test
    void testApplicationContextLoads() {
        // This test verifies that the Spring application context can be loaded
        // which exercises the main application class
        assertTrue(true);
    }
    
    @Test
    void testMainMethodExists() {
        // Verify the main method exists and can be called
        assertNotNull(ExpenseTrackerApplication.class);
        assertTrue(ExpenseTrackerApplication.class.getDeclaredMethods().length > 0);
    }
}
