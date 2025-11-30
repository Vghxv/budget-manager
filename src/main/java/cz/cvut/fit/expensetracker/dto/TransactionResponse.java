package cz.cvut.fit.expensetracker.dto;

import cz.cvut.fit.expensetracker.entity.Transaction;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@AllArgsConstructor
public class TransactionResponse {
    private Long id;
    private Long userId;
    private List<Long> tagIds;
    private Long sourceId;
    private BigDecimal amount;
    private String title;
    private String description;
    private LocalDate date;
    private Transaction.TransactionType type;
}

