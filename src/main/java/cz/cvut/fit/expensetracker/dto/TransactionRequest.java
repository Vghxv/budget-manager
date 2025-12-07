package cz.cvut.fit.expensetracker.dto;

import cz.cvut.fit.expensetracker.entity.Transaction;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class TransactionRequest {
    @NotNull(message = "Source ID is required")
    private Long sourceId;
    
    @NotNull(message = "Tag IDs are required")
    private List<Long> tagIds;
    
    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal amount;
    
    @NotBlank(message = "Title is required")
    private String title;
    
    private String description;
    
    @NotNull(message = "Date is required")
    private LocalDate date;
    
    @NotNull(message = "Type is required")
    private Transaction.TransactionType type;
}

