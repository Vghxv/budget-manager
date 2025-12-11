package cz.cvut.fit.expensetracker.entity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class TransactionTest {

    private User testUser;
    private Source testSource;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("hash");

        testSource = new Source();
        testSource.setId(1L);
        testSource.setName("Test Source");
        testSource.setIcon("icon");
        testSource.setColor("#FF0000");
        testSource.setUser(testUser);
    }

    @Test
    void testNoArgsConstructor() {
        Transaction transaction = new Transaction();
        assertNotNull(transaction);
        assertNull(transaction.getId());
        assertNull(transaction.getUser());
        assertNull(transaction.getSource());
        assertNull(transaction.getAmount());
        assertNull(transaction.getTitle());
        assertNull(transaction.getDescription());
        assertNull(transaction.getDate());
        assertNull(transaction.getType());
        assertNotNull(transaction.getTransactionTags());
        assertTrue(transaction.getTransactionTags().isEmpty());
    }

    @Test
    void testAllArgsConstructor() {
        List<TransactionTag> tags = new ArrayList<>();
        Transaction transaction = new Transaction(
                1L, testUser, testSource, new BigDecimal("100.50"),
                "Test Transaction", "Test Description", LocalDate.now(),
                Transaction.TransactionType.EXPENSE, tags
        );

        assertEquals(1L, transaction.getId());
        assertEquals(testUser, transaction.getUser());
        assertEquals(testSource, transaction.getSource());
        assertEquals(new BigDecimal("100.50"), transaction.getAmount());
        assertEquals("Test Transaction", transaction.getTitle());
        assertEquals("Test Description", transaction.getDescription());
        assertEquals(LocalDate.now(), transaction.getDate());
        assertEquals(Transaction.TransactionType.EXPENSE, transaction.getType());
        assertEquals(tags, transaction.getTransactionTags());
    }

    @Test
    void testGettersAndSetters() {
        Transaction transaction = new Transaction();
        
        transaction.setId(1L);
        transaction.setUser(testUser);
        transaction.setSource(testSource);
        transaction.setAmount(new BigDecimal("200.75"));
        transaction.setTitle("Updated Title");
        transaction.setDescription("Updated Description");
        transaction.setDate(LocalDate.of(2024, 1, 15));
        transaction.setType(Transaction.TransactionType.INCOME);
        
        List<TransactionTag> tags = new ArrayList<>();
        TransactionTag tag = new TransactionTag();
        tags.add(tag);
        transaction.setTransactionTags(tags);

        assertEquals(1L, transaction.getId());
        assertEquals(testUser, transaction.getUser());
        assertEquals(testSource, transaction.getSource());
        assertEquals(new BigDecimal("200.75"), transaction.getAmount());
        assertEquals("Updated Title", transaction.getTitle());
        assertEquals("Updated Description", transaction.getDescription());
        assertEquals(LocalDate.of(2024, 1, 15), transaction.getDate());
        assertEquals(Transaction.TransactionType.INCOME, transaction.getType());
        assertEquals(1, transaction.getTransactionTags().size());
    }

    @Test
    void testTransactionTagsCollection() {
        Transaction transaction = new Transaction();
        assertNotNull(transaction.getTransactionTags());
        assertTrue(transaction.getTransactionTags().isEmpty());

        TransactionTag tag1 = new TransactionTag();
        TransactionTag tag2 = new TransactionTag();
        transaction.getTransactionTags().add(tag1);
        transaction.getTransactionTags().add(tag2);

        assertEquals(2, transaction.getTransactionTags().size());
    }

    @Test
    void testEqualsAndHashCode() {
        Transaction transaction1 = new Transaction();
        transaction1.setId(1L);
        transaction1.setUser(testUser);
        transaction1.setSource(testSource);
        transaction1.setAmount(new BigDecimal("100.50"));
        transaction1.setTitle("Test");
        transaction1.setDate(LocalDate.of(2024, 1, 1));
        transaction1.setType(Transaction.TransactionType.EXPENSE);

        Transaction transaction2 = new Transaction();
        transaction2.setId(1L);
        transaction2.setUser(testUser);
        transaction2.setSource(testSource);
        transaction2.setAmount(new BigDecimal("100.50"));
        transaction2.setTitle("Test");
        transaction2.setDate(LocalDate.of(2024, 1, 1));
        transaction2.setType(Transaction.TransactionType.EXPENSE);

        Transaction transaction3 = new Transaction();
        transaction3.setId(2L);
        transaction3.setUser(testUser);
        transaction3.setSource(testSource);
        transaction3.setAmount(new BigDecimal("100.50"));
        transaction3.setTitle("Test");
        transaction3.setDate(LocalDate.of(2024, 1, 1));
        transaction3.setType(Transaction.TransactionType.EXPENSE);

        assertEquals(transaction1, transaction2);
        assertEquals(transaction1.hashCode(), transaction2.hashCode());
        assertNotEquals(transaction1, transaction3);
    }

    @Test
    void testToString() {
        Transaction transaction = new Transaction();
        transaction.setId(1L);
        transaction.setTitle("Test Transaction");
        transaction.setAmount(new BigDecimal("100.50"));
        transaction.setType(Transaction.TransactionType.EXPENSE);

        String toString = transaction.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test Transaction"));
    }

    @Test
    void testTransactionTypeEnum() {
        Transaction.TransactionType expense = Transaction.TransactionType.EXPENSE;
        Transaction.TransactionType income = Transaction.TransactionType.INCOME;

        assertNotNull(expense);
        assertNotNull(income);
        assertNotEquals(expense, income);
        
        Transaction.TransactionType[] values = Transaction.TransactionType.values();
        assertEquals(2, values.length);
        assertTrue(List.of(values).contains(expense));
        assertTrue(List.of(values).contains(income));
    }

    @Test
    void testTransactionTypeValueOf() {
        Transaction.TransactionType expense = Transaction.TransactionType.valueOf("EXPENSE");
        Transaction.TransactionType income = Transaction.TransactionType.valueOf("INCOME");

        assertEquals(Transaction.TransactionType.EXPENSE, expense);
        assertEquals(Transaction.TransactionType.INCOME, income);
    }
}
