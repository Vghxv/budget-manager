package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.Source;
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
class SourceRepositoryTest {
    @Autowired
    private SourceRepository sourceRepository;
    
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
        Source source1 = new Source();
        source1.setUser(testUser);
        source1.setName("Debit Card");
        source1.setIcon("card");
        source1.setColor("#3498DB");
        entityManager.persist(source1);
        
        Source source2 = new Source();
        source2.setUser(testUser);
        source2.setName("Cash");
        source2.setIcon("money");
        source2.setColor("#27AE60");
        entityManager.persist(source2);
        entityManager.flush();
        
        List<Source> sources = sourceRepository.findByUserId(testUser.getId());
        
        assertEquals(2, sources.size());
    }
    
    @Test
    void testExistsByIdAndUserId() {
        Source source = new Source();
        source.setUser(testUser);
        source.setName("Debit Card");
        source.setIcon("card");
        source.setColor("#3498DB");
        source = entityManager.persist(source);
        entityManager.flush();
        
        assertTrue(sourceRepository.existsByIdAndUserId(source.getId(), testUser.getId()));
        assertFalse(sourceRepository.existsByIdAndUserId(source.getId(), 999L));
    }
}
