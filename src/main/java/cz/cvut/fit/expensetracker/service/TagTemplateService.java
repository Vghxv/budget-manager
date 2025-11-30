package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.TagTemplateResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TagTemplateService {
    
    private static final List<TagTemplateResponse> TEMPLATES = Arrays.asList(
        new TagTemplateResponse(1L, "Groceries", Tag.TagType.EXPENSE, "#10b981", "🛒", "Food and household items"),
        new TagTemplateResponse(2L, "Restaurants", Tag.TagType.EXPENSE, "#ef4444", "🍽️", "Dining out"),
        new TagTemplateResponse(3L, "Transportation", Tag.TagType.EXPENSE, "#3b82f6", "🚗", "Gas, parking, public transport"),
        new TagTemplateResponse(4L, "Entertainment", Tag.TagType.EXPENSE, "#8b5cf6", "🎬", "Movies, games, events"),
        new TagTemplateResponse(5L, "Shopping", Tag.TagType.EXPENSE, "#ec4899", "🛍️", "Clothes, electronics, etc."),
        new TagTemplateResponse(6L, "Bills", Tag.TagType.EXPENSE, "#f59e0b", "💡", "Utilities, rent, subscriptions"),
        new TagTemplateResponse(7L, "Healthcare", Tag.TagType.EXPENSE, "#06b6d4", "🏥", "Medical expenses"),
        new TagTemplateResponse(8L, "Education", Tag.TagType.EXPENSE, "#6366f1", "📚", "Courses, books, training"),
        new TagTemplateResponse(9L, "Salary", Tag.TagType.INCOME, "#22c55e", "💰", "Monthly salary"),
        new TagTemplateResponse(10L, "Freelance", Tag.TagType.INCOME, "#14b8a6", "💼", "Freelance work"),
        new TagTemplateResponse(11L, "Investment", Tag.TagType.INCOME, "#84cc16", "📈", "Investment returns"),
        new TagTemplateResponse(12L, "Gift", Tag.TagType.INCOME, "#d946ef", "🎁", "Gifts received")
    );

    @Transactional(readOnly = true)
    public List<TagTemplateResponse> getAllTemplates() {
        return TEMPLATES;
    }

    @Transactional(readOnly = true)
    public List<TagTemplateResponse> getTemplatesByType(Tag.TagType type) {
        return TEMPLATES.stream()
                .filter(template -> template.getType() == type)
                .collect(Collectors.toList());
    }
}

