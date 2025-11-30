package cz.cvut.fit.expensetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class SpendingBySource {
    private Long sourceId;
    private String sourceName;
    private BigDecimal totalAmount;
    private Long transactionCount;
}

