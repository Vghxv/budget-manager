package cz.cvut.fit.expensetracker.dto;

import cz.cvut.fit.expensetracker.entity.Tag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TagRequest {
    @NotBlank(message = "Name is required")
    private String name;
    
    @NotNull(message = "Type is required")
    private Tag.TagType type;
    
    @NotBlank(message = "Color is required")
    private String color;
    
    @NotBlank(message = "Icon is required")
    private String icon;
}

