package cz.cvut.fit.expensetracker.entity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TransactionTagTest {

    private User testUser;
    private Transaction testTransaction;
    private Tag testTag;
    private TransactionTag transactionTag;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("hash");

        Source testSource = new Source();
        testSource.setId(1L);
        testSource.setUser(testUser);
        testSource.setName("Test Source");
        testSource.setIcon("icon");
        testSource.setColor("#FF0000");

        testTransaction = new Transaction();
        testTransaction.setId(1L);
        testTransaction.setUser(testUser);
        testTransaction.setSource(testSource);

        testTag = new Tag();
        testTag.setId(1L);
        testTag.setUser(testUser);
        testTag.setName("Test Tag");
        testTag.setType(Tag.TagType.EXPENSE);
        testTag.setColor("#FF0000");
        testTag.setIcon("icon");

        transactionTag = new TransactionTag();
    }

    @Test
    void testNoArgsConstructor() {
        TransactionTag newTransactionTag = new TransactionTag();
        assertNotNull(newTransactionTag);
        assertNull(newTransactionTag.getId());
        assertNull(newTransactionTag.getTransaction());
        assertNull(newTransactionTag.getTag());
    }

    @Test
    void testAllArgsConstructor() {
        TransactionTag newTransactionTag = new TransactionTag(
                1L, testTransaction, testTag
        );

        assertEquals(1L, newTransactionTag.getId());
        assertEquals(testTransaction, newTransactionTag.getTransaction());
        assertEquals(testTag, newTransactionTag.getTag());
    }

    @Test
    void testGettersAndSetters() {
        transactionTag.setId(1L);
        transactionTag.setTransaction(testTransaction);
        transactionTag.setTag(testTag);

        assertEquals(1L, transactionTag.getId());
        assertEquals(testTransaction, transactionTag.getTransaction());
        assertEquals(testTag, transactionTag.getTag());
    }

    @Test
    void testEqualsAndHashCode() {
        TransactionTag transactionTag1 = new TransactionTag();
        transactionTag1.setId(1L);
        transactionTag1.setTransaction(testTransaction);
        transactionTag1.setTag(testTag);

        TransactionTag transactionTag2 = new TransactionTag();
        transactionTag2.setId(1L);
        transactionTag2.setTransaction(testTransaction);
        transactionTag2.setTag(testTag);

        TransactionTag transactionTag3 = new TransactionTag();
        transactionTag3.setId(2L);
        transactionTag3.setTransaction(testTransaction);
        transactionTag3.setTag(testTag);

        assertEquals(transactionTag1, transactionTag2);
        assertEquals(transactionTag1.hashCode(), transactionTag2.hashCode());
        assertNotEquals(transactionTag1, transactionTag3);
    }

    @Test
    void testToString() {
        transactionTag.setId(1L);
        transactionTag.setTransaction(testTransaction);
        transactionTag.setTag(testTag);

        String toString = transactionTag.toString();
        assertNotNull(toString);
    }
}
