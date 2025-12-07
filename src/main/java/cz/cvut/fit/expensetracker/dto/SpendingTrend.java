package cz.cvut.fit.expensetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@AllArgsConstructor
public class SpendingTrend {
    private String month;
    private BigDecimal totalAmount;
    private List<SourceBreakdown> sourceBreakdown;
    
    @Data
    @AllArgsConstructor
    public static class SourceBreakdown {
        private Long sourceId;
        private String sourceName;
        private BigDecimal amount;
    }
}

