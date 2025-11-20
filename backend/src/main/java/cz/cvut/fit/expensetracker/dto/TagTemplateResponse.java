package cz.cvut.fit.expensetracker.dto;

import cz.cvut.fit.expensetracker.entity.Tag;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class TagTemplateResponse {
    private Long id;
    private String name;
    private Tag.TagType type;
    private String color;
    private String icon;
    private String description;
}

