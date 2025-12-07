package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.TransactionTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionTagRepository extends JpaRepository<TransactionTag, Long> {
    List<TransactionTag> findByTransactionId(Long transactionId);
    
    @Query("SELECT tt.tag.id FROM TransactionTag tt WHERE tt.transaction.id = :transactionId")
    List<Long> findTagIdsByTransactionId(@Param("transactionId") Long transactionId);
    
    @Query("SELECT CASE WHEN COUNT(tt) > 0 THEN true ELSE false END FROM TransactionTag tt WHERE tt.transaction.id = :transactionId AND tt.tag.id = :tagId")
    boolean existsByTransactionIdAndTagId(@Param("transactionId") Long transactionId, @Param("tagId") Long tagId);
    
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("DELETE FROM TransactionTag tt WHERE tt.transaction.id = :transactionId")
    void deleteByTransactionId(@Param("transactionId") Long transactionId);
}

