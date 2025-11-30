package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.entity.UserFavoriteTag;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class UserFavoriteTagRepositoryTest {
    @Autowired
    private UserFavoriteTagRepository favoriteTagRepository;
    
    @Autowired
    private TestEntityManager entityManager;
    
    private User testUser;
    private Tag testTag1;
    private Tag testTag2;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("hash");
        testUser = entityManager.persist(testUser);
        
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
    void testFindTagsByUserId() {
        UserFavoriteTag fav1 = new UserFavoriteTag();
        fav1.setUser(testUser);
        fav1.setTag(testTag1);
        entityManager.persist(fav1);
        
        UserFavoriteTag fav2 = new UserFavoriteTag();
        fav2.setUser(testUser);
        fav2.setTag(testTag2);
        entityManager.persist(fav2);
        entityManager.flush();
        
        List<Tag> favoriteTags = favoriteTagRepository.findTagsByUserId(testUser.getId());
        
        assertEquals(2, favoriteTags.size());
    }
    
    @Test
    void testFindByUserIdAndTagId() {
        UserFavoriteTag fav = new UserFavoriteTag();
        fav.setUser(testUser);
        fav.setTag(testTag1);
        entityManager.persist(fav);
        entityManager.flush();
        
        Optional<UserFavoriteTag> found = favoriteTagRepository.findByUserIdAndTagId(
                testUser.getId(), testTag1.getId());
        
        assertTrue(found.isPresent());
        assertEquals(testTag1.getId(), found.get().getTag().getId());
    }
    
    @Test
    void testExistsByUserIdAndTagId() {
        UserFavoriteTag fav = new UserFavoriteTag();
        fav.setUser(testUser);
        fav.setTag(testTag1);
        entityManager.persist(fav);
        entityManager.flush();
        
        assertTrue(favoriteTagRepository.existsByUserIdAndTagId(
                testUser.getId(), testTag1.getId()));
        assertFalse(favoriteTagRepository.existsByUserIdAndTagId(
                testUser.getId(), 999L));
    }
    
    @Test
    void testDeleteByUserIdAndTagId() {
        UserFavoriteTag fav = new UserFavoriteTag();
        fav.setUser(testUser);
        fav.setTag(testTag1);
        entityManager.persist(fav);
        entityManager.flush();
        
        favoriteTagRepository.deleteByUserIdAndTagId(testUser.getId(), testTag1.getId());
        entityManager.flush();
        
        assertFalse(favoriteTagRepository.existsByUserIdAndTagId(
                testUser.getId(), testTag1.getId()));
    }
}
