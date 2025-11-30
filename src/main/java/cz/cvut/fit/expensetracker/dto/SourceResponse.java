package cz.cvut.fit.expensetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class SourceResponse {
    private Long id;
    private Long userId;
    private String name;
    private String icon;
    private String color;
    private LocalDateTime createdAt;
}

