package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.Source;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SourceRepository extends JpaRepository<Source, Long> {
    List<Source> findByUserId(Long userId);
    boolean existsByIdAndUserId(Long id, Long userId);
}

