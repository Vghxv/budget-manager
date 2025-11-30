package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class TransactionRepositoryTest {
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private TestEntityManager entityManager;
    
    private User testUser;
    private Source testSource;
    private Tag testTag1;
    private Tag testTag2;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("hash");
        testUser = entityManager.persist(testUser);
        
        testSource = new Source();
        testSource.setUser(testUser);
        testSource.setName("Debit Card");
        testSource.setIcon("card");
        testSource.setColor("#3498DB");
        testSource = entityManager.persist(testSource);
        
        testTag1 = new Tag();
        testTag1.setUser(testUser);
        testTag1.setName("Groceries");
        testTag1.setType(Tag.TagType.EXPENSE);
        testTag1.setColor("#FF5733");
        testTag1.setIcon("cart");
        testTag1 = entityManager.persist(testTag1);
        
        testTag2 = new Tag();
        testTag2.setUser(testUser);
        testTag2.setName("Transport");
        testTag2.setType(Tag.TagType.EXPENSE);
        testTag2.setColor("#3498DB");
        testTag2.setIcon("bus");
        testTag2 = entityManager.persist(testTag2);
        
        entityManager.flush();
    }
    
    @Test
    void testFindByUserId() {
        Transaction t1 = createTransaction("Shopping", new BigDecimal("50.00"), LocalDate.now());
        Transaction t2 = createTransaction("Bus fare", new BigDecimal("5.00"), LocalDate.now());
        
        List<Transaction> transactions = transactionRepository.findByUserId(testUser.getId());
        
        assertEquals(2, transactions.size());
    }
    
    @Test
    void testFindByUserIdAndDateBetween() {
        LocalDate startDate = LocalDate.of(2024, 1, 1);
        LocalDate endDate = LocalDate.of(2024, 1, 31);
        
        createTransaction("Jan Transaction", new BigDecimal("50.00"), LocalDate.of(2024, 1, 15));
        createTransaction("Feb Transaction", new BigDecimal("30.00"), LocalDate.of(2024, 2, 15));
        
        List<Transaction> transactions = transactionRepository.findByUserIdAndDateBetween(
                testUser.getId(), startDate, endDate);
        
        assertEquals(1, transactions.size());
        assertEquals("Jan Transaction", transactions.get(0).getTitle());
    }
    
    @Test
    void testFindByUserIdAndTagIds() {
        Transaction t1 = createTransaction("Shopping", new BigDecimal("50.00"), LocalDate.now());
        addTagToTransaction(t1, testTag1);
        
        Transaction t2 = createTransaction("Bus fare", new BigDecimal("5.00"), LocalDate.now());
        addTagToTransaction(t2, testTag2);
        
        List<Transaction> transactions = transactionRepository.findByUserIdAndTagIds(
                testUser.getId(), Arrays.asList(testTag1.getId()));
        
        assertTrue(transactions.size() >= 1);
        assertTrue(transactions.stream().anyMatch(t -> t.getTitle().equals("Shopping")));
    }
    
    @Test
    void testExistsByIdAndUserId() {
        Transaction transaction = createTransaction("Test", new BigDecimal("10.00"), LocalDate.now());
        
        assertTrue(transactionRepository.existsByIdAndUserId(transaction.getId(), testUser.getId()));
        assertFalse(transactionRepository.existsByIdAndUserId(transaction.getId(), 999L));
    }
    
    @Test
    void testFindMonthlySpendingByTagAndSource_ComplexQuery() {
        // Create multiple transactions with different tags and amounts
        LocalDate jan1 = LocalDate.of(2024, 1, 1);
        LocalDate jan31 = LocalDate.of(2024, 1, 31);
        
        Transaction t1 = new Transaction();
        t1.setUser(testUser);
        t1.setSource(testSource);
        t1.setAmount(new BigDecimal("100.00"));
        t1.setTitle("Groceries 1");
        t1.setDate(LocalDate.of(2024, 1, 15));
        t1.setType(Transaction.TransactionType.EXPENSE);
        t1 = entityManager.persist(t1);
        addTagToTransaction(t1, testTag1);
        
        Transaction t2 = new Transaction();
        t2.setUser(testUser);
        t2.setSource(testSource);
        t2.setAmount(new BigDecimal("50.00"));
        t2.setTitle("Groceries 2");
        t2.setDate(LocalDate.of(2024, 1, 20));
        t2.setType(Transaction.TransactionType.EXPENSE);
        t2 = entityManager.persist(t2);
        addTagToTransaction(t2, testTag1);
        
        Transaction t3 = new Transaction();
        t3.setUser(testUser);
        t3.setSource(testSource);
        t3.setAmount(new BigDecimal("30.00"));
        t3.setTitle("Transport");
        t3.setDate(LocalDate.of(2024, 1, 25));
        t3.setType(Transaction.TransactionType.EXPENSE);
        t3 = entityManager.persist(t3);
        addTagToTransaction(t3, testTag2);
        
        entityManager.flush();
        entityManager.clear();
        
        List<Object[]> results = transactionRepository.findMonthlySpendingByTagAndSource(
                testUser.getId(), jan1, jan31);
        
        assertNotNull(results);
        assertTrue(results.size() >= 2); // At least 2 tag-source combinations
        
        // Verify structure: tagName, sourceName, totalAmount, transactionCount
        for (Object[] result : results) {
            assertNotNull(result[0]); // Tag name
            assertNotNull(result[1]); // Source name
            assertNotNull(result[2]); // Total amount
            assertNotNull(result[3]); // Transaction count
        }
    }
    
    private Transaction createTransaction(String title, BigDecimal amount, LocalDate date) {
        Transaction transaction = new Transaction();
        transaction.setUser(testUser);
        transaction.setSource(testSource);
        transaction.setAmount(amount);
        transaction.setTitle(title);
        transaction.setDescription("Description");
        transaction.setDate(date);
        transaction.setType(Transaction.TransactionType.EXPENSE);
        return entityManager.persist(transaction);
    }
    
    private void addTagToTransaction(Transaction transaction, Tag tag) {
        TransactionTag transactionTag = new TransactionTag();
        transactionTag.setTransaction(transaction);
        transactionTag.setTag(tag);
        entityManager.persist(transactionTag);
        entityManager.flush();
    }
}
