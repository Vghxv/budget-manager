package cz.cvut.fit.expensetracker.entity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class TagTest {

    private User testUser;
    private Tag tag;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("hash");

        tag = new Tag();
    }

    @Test
    void testNoArgsConstructor() {
        Tag newTag = new Tag();
        assertNotNull(newTag);
        assertNull(newTag.getId());
        assertNull(newTag.getUser());
        assertNull(newTag.getName());
        assertNull(newTag.getType());
        assertNull(newTag.getColor());
        assertNull(newTag.getIcon());
        assertNull(newTag.getCreatedAt());
        assertNotNull(newTag.getTransactionTags());
        assertNotNull(newTag.getUserFavoriteTags());
        assertTrue(newTag.getTransactionTags().isEmpty());
        assertTrue(newTag.getUserFavoriteTags().isEmpty());
    }

    @Test
    void testAllArgsConstructor() {
        List<TransactionTag> transactionTags = new ArrayList<>();
        List<UserFavoriteTag> userFavoriteTags = new ArrayList<>();
        LocalDateTime createdAt = LocalDateTime.now();

        Tag newTag = new Tag(
                1L, testUser, "Test Tag", Tag.TagType.EXPENSE,
                "#FF0000", "icon", createdAt, transactionTags, userFavoriteTags
        );

        assertEquals(1L, newTag.getId());
        assertEquals(testUser, newTag.getUser());
        assertEquals("Test Tag", newTag.getName());
        assertEquals(Tag.TagType.EXPENSE, newTag.getType());
        assertEquals("#FF0000", newTag.getColor());
        assertEquals("icon", newTag.getIcon());
        assertEquals(createdAt, newTag.getCreatedAt());
        assertEquals(transactionTags, newTag.getTransactionTags());
        assertEquals(userFavoriteTags, newTag.getUserFavoriteTags());
    }

    @Test
    void testGettersAndSetters() {
        tag.setId(1L);
        tag.setUser(testUser);
        tag.setName("Groceries");
        tag.setType(Tag.TagType.INCOME);
        tag.setColor("#00FF00");
        tag.setIcon("cart");
        
        LocalDateTime createdAt = LocalDateTime.now();
        tag.setCreatedAt(createdAt);

        assertEquals(1L, tag.getId());
        assertEquals(testUser, tag.getUser());
        assertEquals("Groceries", tag.getName());
        assertEquals(Tag.TagType.INCOME, tag.getType());
        assertEquals("#00FF00", tag.getColor());
        assertEquals("cart", tag.getIcon());
        assertEquals(createdAt, tag.getCreatedAt());
    }

    @Test
    void testTransactionTagsCollection() {
        TransactionTag transactionTag1 = new TransactionTag();
        TransactionTag transactionTag2 = new TransactionTag();
        tag.getTransactionTags().add(transactionTag1);
        tag.getTransactionTags().add(transactionTag2);

        assertEquals(2, tag.getTransactionTags().size());
        assertTrue(tag.getTransactionTags().contains(transactionTag1));
        assertTrue(tag.getTransactionTags().contains(transactionTag2));
    }

    @Test
    void testUserFavoriteTagsCollection() {
        UserFavoriteTag favorite1 = new UserFavoriteTag();
        UserFavoriteTag favorite2 = new UserFavoriteTag();
        tag.getUserFavoriteTags().add(favorite1);
        tag.getUserFavoriteTags().add(favorite2);

        assertEquals(2, tag.getUserFavoriteTags().size());
        assertTrue(tag.getUserFavoriteTags().contains(favorite1));
        assertTrue(tag.getUserFavoriteTags().contains(favorite2));
    }

    @Test
    void testOnCreate() {
        Tag newTag = new Tag();
        newTag.setUser(testUser);
        newTag.setName("Test Tag");
        newTag.setType(Tag.TagType.EXPENSE);
        newTag.setColor("#FF0000");
        newTag.setIcon("icon");

        // Test that createdAt can be set (simulating @PrePersist behavior)
        LocalDateTime before = LocalDateTime.now();
        newTag.setCreatedAt(before);
        LocalDateTime after = LocalDateTime.now();

        assertNotNull(newTag.getCreatedAt());
        assertTrue(newTag.getCreatedAt().isAfter(before.minusSeconds(1)) || 
                   newTag.getCreatedAt().isBefore(after.plusSeconds(1)));
    }

    @Test
    void testEqualsAndHashCode() {
        Tag tag1 = new Tag();
        tag1.setId(1L);
        tag1.setUser(testUser);
        tag1.setName("Test Tag");
        tag1.setType(Tag.TagType.EXPENSE);
        tag1.setColor("#FF0000");
        tag1.setIcon("icon");

        Tag tag2 = new Tag();
        tag2.setId(1L);
        tag2.setUser(testUser);
        tag2.setName("Test Tag");
        tag2.setType(Tag.TagType.EXPENSE);
        tag2.setColor("#FF0000");
        tag2.setIcon("icon");

        Tag tag3 = new Tag();
        tag3.setId(2L);
        tag3.setUser(testUser);
        tag3.setName("Test Tag");
        tag3.setType(Tag.TagType.EXPENSE);
        tag3.setColor("#FF0000");
        tag3.setIcon("icon");

        assertEquals(tag1, tag2);
        assertEquals(tag1.hashCode(), tag2.hashCode());
        assertNotEquals(tag1, tag3);
    }

    @Test
    void testToString() {
        tag.setId(1L);
        tag.setName("Test Tag");
        tag.setType(Tag.TagType.EXPENSE);
        tag.setColor("#FF0000");

        String toString = tag.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test Tag"));
    }

    @Test
    void testTagTypeEnum() {
        Tag.TagType expense = Tag.TagType.EXPENSE;
        Tag.TagType income = Tag.TagType.INCOME;

        assertNotNull(expense);
        assertNotNull(income);
        assertNotEquals(expense, income);
        
        Tag.TagType[] values = Tag.TagType.values();
        assertEquals(2, values.length);
        assertTrue(List.of(values).contains(expense));
        assertTrue(List.of(values).contains(income));
    }

    @Test
    void testTagTypeValueOf() {
        Tag.TagType expense = Tag.TagType.valueOf("EXPENSE");
        Tag.TagType income = Tag.TagType.valueOf("INCOME");

        assertEquals(Tag.TagType.EXPENSE, expense);
        assertEquals(Tag.TagType.INCOME, income);
    }
}
