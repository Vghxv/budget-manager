package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class TagRepositoryTest {
    @Autowired
    private TagRepository tagRepository;
    
    @Autowired
    private TestEntityManager entityManager;
    
    private User testUser;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("hash");
        testUser = entityManager.persist(testUser);
        entityManager.flush();
    }
    
    @Test
    void testFindByUserId() {
        Tag tag1 = new Tag();
        tag1.setUser(testUser);
        tag1.setName("Groceries");
        tag1.setType(Tag.TagType.EXPENSE);
        tag1.setColor("#FF5733");
        tag1.setIcon("cart");
        entityManager.persist(tag1);
        
        Tag tag2 = new Tag();
        tag2.setUser(testUser);
        tag2.setName("Salary");
        tag2.setType(Tag.TagType.INCOME);
        tag2.setColor("#00FF00");
        tag2.setIcon("money");
        entityManager.persist(tag2);
        entityManager.flush();
        
        List<Tag> tags = tagRepository.findByUserId(testUser.getId());
        
        assertEquals(2, tags.size());
    }
    
    @Test
    void testFindByUserIdAndType() {
        Tag tag1 = new Tag();
        tag1.setUser(testUser);
        tag1.setName("Groceries");
        tag1.setType(Tag.TagType.EXPENSE);
        tag1.setColor("#FF5733");
        tag1.setIcon("cart");
        entityManager.persist(tag1);
        
        Tag tag2 = new Tag();
        tag2.setUser(testUser);
        tag2.setName("Salary");
        tag2.setType(Tag.TagType.INCOME);
        tag2.setColor("#00FF00");
        tag2.setIcon("money");
        entityManager.persist(tag2);
        entityManager.flush();
        
        List<Tag> expenseTags = tagRepository.findByUserIdAndType(testUser.getId(), Tag.TagType.EXPENSE);
        
        assertEquals(1, expenseTags.size());
        assertEquals("Groceries", expenseTags.get(0).getName());
    }
    
    @Test
    void testExistsByIdAndUserId() {
        Tag tag = new Tag();
        tag.setUser(testUser);
        tag.setName("Groceries");
        tag.setType(Tag.TagType.EXPENSE);
        tag.setColor("#FF5733");
        tag.setIcon("cart");
        tag = entityManager.persist(tag);
        entityManager.flush();
        
        assertTrue(tagRepository.existsByIdAndUserId(tag.getId(), testUser.getId()));
        assertFalse(tagRepository.existsByIdAndUserId(tag.getId(), 999L));
    }
}
