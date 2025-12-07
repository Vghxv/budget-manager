package cz.cvut.fit.expensetracker.dto;

import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class TransactionUpdateRequest {
    private Long sourceId;
    
    private List<Long> tagIds;
    
    @Positive(message = "Amount must be positive")
    private BigDecimal amount;
    
    private String title;
    
    private String description;
    
    private LocalDate date;
    
    // Type is not included - it cannot be updated
}

