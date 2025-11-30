package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.UserFavoriteTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserFavoriteTagRepository extends JpaRepository<UserFavoriteTag, Long> {
    @Query("SELECT uft.tag FROM UserFavoriteTag uft WHERE uft.user.id = :userId")
    List<cz.cvut.fit.expensetracker.entity.Tag> findTagsByUserId(@Param("userId") Long userId);
    
    Optional<UserFavoriteTag> findByUserIdAndTagId(Long userId, Long tagId);
    
    boolean existsByUserIdAndTagId(Long userId, Long tagId);
    
    void deleteByUserIdAndTagId(Long userId, Long tagId);
}

