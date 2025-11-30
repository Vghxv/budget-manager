package cz.cvut.fit.expensetracker.dto;

import cz.cvut.fit.expensetracker.entity.Tag;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class TagResponse {
    private Long id;
    private Long userId;
    private String name;
    private Tag.TagType type;
    private String color;
    private String icon;
    private LocalDateTime createdAt;
}

