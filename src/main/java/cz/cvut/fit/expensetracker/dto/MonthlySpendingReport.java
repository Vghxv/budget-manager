package cz.cvut.fit.expensetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@AllArgsConstructor
public class MonthlySpendingReport {
    private List<String> tagNames;
    private String sourceName;
    private BigDecimal totalAmount;
    private Long transactionCount;
}

