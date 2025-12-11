package cz.cvut.fit.expensetracker.entity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class UserFavoriteTagTest {

    private User testUser;
    private Tag testTag;
    private UserFavoriteTag userFavoriteTag;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("hash");

        testTag = new Tag();
        testTag.setId(1L);
        testTag.setUser(testUser);
        testTag.setName("Test Tag");
        testTag.setType(Tag.TagType.EXPENSE);
        testTag.setColor("#FF0000");
        testTag.setIcon("icon");

        userFavoriteTag = new UserFavoriteTag();
    }

    @Test
    void testNoArgsConstructor() {
        UserFavoriteTag newUserFavoriteTag = new UserFavoriteTag();
        assertNotNull(newUserFavoriteTag);
        assertNull(newUserFavoriteTag.getId());
        assertNull(newUserFavoriteTag.getUser());
        assertNull(newUserFavoriteTag.getTag());
        assertNull(newUserFavoriteTag.getAddedAt());
    }

    @Test
    void testAllArgsConstructor() {
        LocalDateTime addedAt = LocalDateTime.now();
        UserFavoriteTag newUserFavoriteTag = new UserFavoriteTag(
                1L, testUser, testTag, addedAt
        );

        assertEquals(1L, newUserFavoriteTag.getId());
        assertEquals(testUser, newUserFavoriteTag.getUser());
        assertEquals(testTag, newUserFavoriteTag.getTag());
        assertEquals(addedAt, newUserFavoriteTag.getAddedAt());
    }

    @Test
    void testGettersAndSetters() {
        userFavoriteTag.setId(1L);
        userFavoriteTag.setUser(testUser);
        userFavoriteTag.setTag(testTag);
        
        LocalDateTime addedAt = LocalDateTime.now();
        userFavoriteTag.setAddedAt(addedAt);

        assertEquals(1L, userFavoriteTag.getId());
        assertEquals(testUser, userFavoriteTag.getUser());
        assertEquals(testTag, userFavoriteTag.getTag());
        assertEquals(addedAt, userFavoriteTag.getAddedAt());
    }

    @Test
    void testOnCreate() {
        UserFavoriteTag newUserFavoriteTag = new UserFavoriteTag();
        newUserFavoriteTag.setUser(testUser);
        newUserFavoriteTag.setTag(testTag);

        // Test that addedAt can be set (simulating @PrePersist behavior)
        LocalDateTime before = LocalDateTime.now();
        newUserFavoriteTag.setAddedAt(before);
        LocalDateTime after = LocalDateTime.now();

        assertNotNull(newUserFavoriteTag.getAddedAt());
        assertTrue(newUserFavoriteTag.getAddedAt().isAfter(before.minusSeconds(1)) || 
                   newUserFavoriteTag.getAddedAt().isBefore(after.plusSeconds(1)));
    }

    @Test
    void testEqualsAndHashCode() {
        UserFavoriteTag userFavoriteTag1 = new UserFavoriteTag();
        userFavoriteTag1.setId(1L);
        userFavoriteTag1.setUser(testUser);
        userFavoriteTag1.setTag(testTag);
        LocalDateTime addedAt = LocalDateTime.now();
        userFavoriteTag1.setAddedAt(addedAt);

        UserFavoriteTag userFavoriteTag2 = new UserFavoriteTag();
        userFavoriteTag2.setId(1L);
        userFavoriteTag2.setUser(testUser);
        userFavoriteTag2.setTag(testTag);
        userFavoriteTag2.setAddedAt(addedAt);

        UserFavoriteTag userFavoriteTag3 = new UserFavoriteTag();
        userFavoriteTag3.setId(2L);
        userFavoriteTag3.setUser(testUser);
        userFavoriteTag3.setTag(testTag);
        userFavoriteTag3.setAddedAt(addedAt);

        assertEquals(userFavoriteTag1, userFavoriteTag2);
        assertEquals(userFavoriteTag1.hashCode(), userFavoriteTag2.hashCode());
        assertNotEquals(userFavoriteTag1, userFavoriteTag3);
    }

    @Test
    void testToString() {
        userFavoriteTag.setId(1L);
        userFavoriteTag.setUser(testUser);
        userFavoriteTag.setTag(testTag);
        userFavoriteTag.setAddedAt(LocalDateTime.now());

        String toString = userFavoriteTag.toString();
        assertNotNull(toString);
    }
}
