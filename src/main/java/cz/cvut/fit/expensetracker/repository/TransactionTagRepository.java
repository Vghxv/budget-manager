package cz.cvut.fit.expensetracker.repository;

import cz.cvut.fit.expensetracker.entity.TransactionTag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionTagRepository extends JpaRepository<TransactionTag, Long> {
    List<TransactionTag> findByTransactionId(Long transactionId);
    
    @Query("SELECT tt.tag.id FROM TransactionTag tt WHERE tt.transaction.id = :transactionId")
    List<Long> findTagIdsByTransactionId(@Param("transactionId") Long transactionId);
    
    void deleteByTransactionId(Long transactionId);
}

