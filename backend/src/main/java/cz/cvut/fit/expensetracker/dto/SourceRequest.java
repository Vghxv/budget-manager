package cz.cvut.fit.expensetracker.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SourceRequest {
    @NotBlank(message = "Name is required")
    private String name;
    
    @NotBlank(message = "Icon is required")
    private String icon;
    
    @NotBlank(message = "Color is required")
    private String color;
}

