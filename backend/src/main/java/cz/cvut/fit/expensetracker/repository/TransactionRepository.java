package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId")
    List<Transaction> findByUserId(@Param("userId") Long userId);
    
    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId AND t.date BETWEEN :startDate AND :endDate")
    List<Transaction> findByUserIdAndDateBetween(
        @Param("userId") Long userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );
    
    @Query("SELECT t FROM Transaction t " +
           "JOIN t.transactionTags tt " +
           "WHERE t.user.id = :userId " +
           "AND tt.tag.id IN :tagIds")
    List<Transaction> findByUserIdAndTagIds(@Param("userId") Long userId, @Param("tagIds") List<Long> tagIds);
    
    @Query("SELECT t FROM Transaction t " +
           "JOIN t.transactionTags tt " +
           "WHERE t.user.id = :userId " +
           "AND t.date BETWEEN :startDate AND :endDate " +
           "AND tt.tag.id IN :tagIds")
    List<Transaction> findByUserIdAndDateBetweenAndTagIds(
        @Param("userId") Long userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate,
        @Param("tagIds") List<Long> tagIds
    );
    
    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END FROM Transaction t WHERE t.id = :id AND t.user.id = :userId")
    boolean existsByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);
    
    // Complex JPQL query for monthly spending report by tag and source
    @Query("SELECT t.name, s.name, SUM(tr.amount), COUNT(tr.id) " +
           "FROM Transaction tr " +
           "JOIN tr.transactionTags tt " +
           "JOIN tt.tag t " +
           "JOIN tr.source s " +
           "WHERE tr.user.id = :userId " +
           "AND tr.date BETWEEN :startDate AND :endDate " +
           "AND tr.type = 'EXPENSE' " +
           "GROUP BY t.id, t.name, s.id, s.name " +
           "HAVING SUM(tr.amount) > 0 " +
           "ORDER BY SUM(tr.amount) DESC")
    List<Object[]> findMonthlySpendingByTagAndSource(
        @Param("userId") Long userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );
}

