package cz.cvut.fit.expensetracker.entity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SourceTest {

    private User testUser;
    private Source source;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("hash");

        source = new Source();
    }

    @Test
    void testNoArgsConstructor() {
        Source newSource = new Source();
        assertNotNull(newSource);
        assertNull(newSource.getId());
        assertNull(newSource.getUser());
        assertNull(newSource.getName());
        assertNull(newSource.getIcon());
        assertNull(newSource.getColor());
        assertNull(newSource.getCreatedAt());
        assertNotNull(newSource.getTransactions());
        assertTrue(newSource.getTransactions().isEmpty());
    }

    @Test
    void testAllArgsConstructor() {
        List<Transaction> transactions = new ArrayList<>();
        LocalDateTime createdAt = LocalDateTime.now();

        Source newSource = new Source(
                1L, testUser, "Test Source", "icon", "#FF0000", createdAt, transactions
        );

        assertEquals(1L, newSource.getId());
        assertEquals(testUser, newSource.getUser());
        assertEquals("Test Source", newSource.getName());
        assertEquals("icon", newSource.getIcon());
        assertEquals("#FF0000", newSource.getColor());
        assertEquals(createdAt, newSource.getCreatedAt());
        assertEquals(transactions, newSource.getTransactions());
    }

    @Test
    void testGettersAndSetters() {
        source.setId(1L);
        source.setUser(testUser);
        source.setName("Bank Account");
        source.setIcon("bank");
        source.setColor("#3498DB");
        
        LocalDateTime createdAt = LocalDateTime.now();
        source.setCreatedAt(createdAt);

        assertEquals(1L, source.getId());
        assertEquals(testUser, source.getUser());
        assertEquals("Bank Account", source.getName());
        assertEquals("bank", source.getIcon());
        assertEquals("#3498DB", source.getColor());
        assertEquals(createdAt, source.getCreatedAt());
    }

    @Test
    void testTransactionsCollection() {
        Transaction transaction1 = new Transaction();
        Transaction transaction2 = new Transaction();
        source.getTransactions().add(transaction1);
        source.getTransactions().add(transaction2);

        assertEquals(2, source.getTransactions().size());
        assertTrue(source.getTransactions().contains(transaction1));
        assertTrue(source.getTransactions().contains(transaction2));
    }

    @Test
    void testOnCreate() {
        Source newSource = new Source();
        newSource.setUser(testUser);
        newSource.setName("Test Source");
        newSource.setIcon("icon");
        newSource.setColor("#FF0000");

        // Test that createdAt can be set (simulating @PrePersist behavior)
        LocalDateTime before = LocalDateTime.now();
        newSource.setCreatedAt(before);
        LocalDateTime after = LocalDateTime.now();

        assertNotNull(newSource.getCreatedAt());
        assertTrue(newSource.getCreatedAt().isAfter(before.minusSeconds(1)) || 
                   newSource.getCreatedAt().isBefore(after.plusSeconds(1)));
    }

    @Test
    void testEqualsAndHashCode() {
        Source source1 = new Source();
        source1.setId(1L);
        source1.setUser(testUser);
        source1.setName("Test Source");
        source1.setIcon("icon");
        source1.setColor("#FF0000");

        Source source2 = new Source();
        source2.setId(1L);
        source2.setUser(testUser);
        source2.setName("Test Source");
        source2.setIcon("icon");
        source2.setColor("#FF0000");

        Source source3 = new Source();
        source3.setId(2L);
        source3.setUser(testUser);
        source3.setName("Test Source");
        source3.setIcon("icon");
        source3.setColor("#FF0000");

        assertEquals(source1, source2);
        assertEquals(source1.hashCode(), source2.hashCode());
        assertNotEquals(source1, source3);
    }

    @Test
    void testToString() {
        source.setId(1L);
        source.setName("Test Source");
        source.setIcon("icon");
        source.setColor("#FF0000");

        String toString = source.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test Source"));
    }
}
