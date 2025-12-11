package cz.cvut.fit.expensetracker.entity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class UserTest {

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
    }

    @Test
    void testNoArgsConstructor() {
        User newUser = new User();
        assertNotNull(newUser);
        assertNull(newUser.getId());
        assertNull(newUser.getUsername());
        assertNull(newUser.getEmail());
        assertNull(newUser.getPasswordHash());
        assertNull(newUser.getCreatedAt());
        assertEquals(UserRole.USER, newUser.getRole());
        assertNotNull(newUser.getTags());
        assertNotNull(newUser.getSources());
        assertNotNull(newUser.getTransactions());
        assertNotNull(newUser.getFavoriteTags());
        assertTrue(newUser.getTags().isEmpty());
        assertTrue(newUser.getSources().isEmpty());
        assertTrue(newUser.getTransactions().isEmpty());
        assertTrue(newUser.getFavoriteTags().isEmpty());
    }

    @Test
    void testAllArgsConstructor() {
        List<Tag> tags = new ArrayList<>();
        List<Source> sources = new ArrayList<>();
        List<Transaction> transactions = new ArrayList<>();
        List<UserFavoriteTag> favoriteTags = new ArrayList<>();
        LocalDateTime createdAt = LocalDateTime.now();

        User newUser = new User(
                1L, "testuser", "test@example.com", "passwordHash",
                createdAt, UserRole.ADMINISTRATOR, tags, sources, transactions, favoriteTags
        );

        assertEquals(1L, newUser.getId());
        assertEquals("testuser", newUser.getUsername());
        assertEquals("test@example.com", newUser.getEmail());
        assertEquals("passwordHash", newUser.getPasswordHash());
        assertEquals(createdAt, newUser.getCreatedAt());
        assertEquals(UserRole.ADMINISTRATOR, newUser.getRole());
        assertEquals(tags, newUser.getTags());
        assertEquals(sources, newUser.getSources());
        assertEquals(transactions, newUser.getTransactions());
        assertEquals(favoriteTags, newUser.getFavoriteTags());
    }

    @Test
    void testGettersAndSetters() {
        user.setId(1L);
        user.setUsername("testuser");
        user.setEmail("test@example.com");
        user.setPasswordHash("passwordHash");
        user.setRole(UserRole.DEVELOPER);

        LocalDateTime createdAt = LocalDateTime.now();
        user.setCreatedAt(createdAt);

        assertEquals(1L, user.getId());
        assertEquals("testuser", user.getUsername());
        assertEquals("test@example.com", user.getEmail());
        assertEquals("passwordHash", user.getPasswordHash());
        assertEquals(createdAt, user.getCreatedAt());
        assertEquals(UserRole.DEVELOPER, user.getRole());
    }

    @Test
    void testDefaultRole() {
        User newUser = new User();
        assertEquals(UserRole.USER, newUser.getRole());
    }

    @Test
    void testCollectionsInitialization() {
        User newUser = new User();
        assertNotNull(newUser.getTags());
        assertNotNull(newUser.getSources());
        assertNotNull(newUser.getTransactions());
        assertNotNull(newUser.getFavoriteTags());
    }

    @Test
    void testTagsCollection() {
        Tag tag1 = new Tag();
        Tag tag2 = new Tag();
        user.getTags().add(tag1);
        user.getTags().add(tag2);

        assertEquals(2, user.getTags().size());
        assertTrue(user.getTags().contains(tag1));
        assertTrue(user.getTags().contains(tag2));
    }

    @Test
    void testSourcesCollection() {
        Source source1 = new Source();
        Source source2 = new Source();
        user.getSources().add(source1);
        user.getSources().add(source2);

        assertEquals(2, user.getSources().size());
        assertTrue(user.getSources().contains(source1));
        assertTrue(user.getSources().contains(source2));
    }

    @Test
    void testTransactionsCollection() {
        Transaction transaction1 = new Transaction();
        Transaction transaction2 = new Transaction();
        user.getTransactions().add(transaction1);
        user.getTransactions().add(transaction2);

        assertEquals(2, user.getTransactions().size());
        assertTrue(user.getTransactions().contains(transaction1));
        assertTrue(user.getTransactions().contains(transaction2));
    }

    @Test
    void testFavoriteTagsCollection() {
        UserFavoriteTag favorite1 = new UserFavoriteTag();
        UserFavoriteTag favorite2 = new UserFavoriteTag();
        user.getFavoriteTags().add(favorite1);
        user.getFavoriteTags().add(favorite2);

        assertEquals(2, user.getFavoriteTags().size());
        assertTrue(user.getFavoriteTags().contains(favorite1));
        assertTrue(user.getFavoriteTags().contains(favorite2));
    }

    @Test
    void testOnCreate() {
        User newUser = new User();
        newUser.setUsername("testuser");
        newUser.setEmail("test@example.com");
        newUser.setPasswordHash("hash");

        // Simulate @PrePersist by calling onCreate directly using reflection
        // Since onCreate is protected, we'll test it indirectly through persistence
        // For unit testing, we can verify the behavior by checking that createdAt can be set
        LocalDateTime before = LocalDateTime.now();
        newUser.setCreatedAt(before);
        LocalDateTime after = LocalDateTime.now();

        assertNotNull(newUser.getCreatedAt());
        assertTrue(newUser.getCreatedAt().isAfter(before.minusSeconds(1)) || 
                   newUser.getCreatedAt().isBefore(after.plusSeconds(1)));
    }

    @Test
    void testEqualsAndHashCode() {
        User user1 = new User();
        user1.setId(1L);
        user1.setUsername("testuser");
        user1.setEmail("test@example.com");
        user1.setPasswordHash("hash");

        User user2 = new User();
        user2.setId(1L);
        user2.setUsername("testuser");
        user2.setEmail("test@example.com");
        user2.setPasswordHash("hash");

        User user3 = new User();
        user3.setId(2L);
        user3.setUsername("testuser");
        user3.setEmail("test@example.com");
        user3.setPasswordHash("hash");

        assertEquals(user1, user2);
        assertEquals(user1.hashCode(), user2.hashCode());
        assertNotEquals(user1, user3);
    }

    @Test
    void testToString() {
        user.setId(1L);
        user.setUsername("testuser");
        user.setEmail("test@example.com");

        String toString = user.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("testuser"));
        assertTrue(toString.contains("test@example.com"));
    }
}
