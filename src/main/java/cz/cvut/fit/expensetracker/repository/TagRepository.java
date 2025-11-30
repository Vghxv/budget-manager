package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.Tag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TagRepository extends JpaRepository<Tag, Long> {
    List<Tag> findByUserId(Long userId);
    List<Tag> findByUserIdAndType(Long userId, Tag.TagType type);
    boolean existsByIdAndUserId(Long id, Long userId);
}

