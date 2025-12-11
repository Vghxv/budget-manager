package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.TagTemplateResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
class TagTemplateServiceTest {
    @InjectMocks
    private TagTemplateService tagTemplateService;
    
    @Test
    void testGetAllTemplates() {
        List<TagTemplateResponse> templates = tagTemplateService.getAllTemplates();
        
        assertNotNull(templates);
        assertFalse(templates.isEmpty());
        assertTrue(templates.size() > 0);
    }
    
    @Test
    void testGetTemplatesByType_Expense() {
        List<TagTemplateResponse> templates = tagTemplateService.getTemplatesByType(Tag.TagType.EXPENSE);
        
        assertNotNull(templates);
        assertFalse(templates.isEmpty());
        templates.forEach(template -> assertEquals(Tag.TagType.EXPENSE, template.getType()));
    }
    
    @Test
    void testGetTemplatesByType_Income() {
        List<TagTemplateResponse> templates = tagTemplateService.getTemplatesByType(Tag.TagType.INCOME);
        
        assertNotNull(templates);
        assertFalse(templates.isEmpty());
        templates.forEach(template -> assertEquals(Tag.TagType.INCOME, template.getType()));
    }
    
    @Test
    void testTemplatesHaveRequiredFields() {
        List<TagTemplateResponse> templates = tagTemplateService.getAllTemplates();
        
        templates.forEach(template -> {
            assertNotNull(template.getId());
            assertNotNull(template.getName());
            assertNotNull(template.getType());
            assertNotNull(template.getColor());
            assertNotNull(template.getIcon());
            assertFalse(template.getName().isEmpty());
            assertFalse(template.getColor().isEmpty());
            assertFalse(template.getIcon().isEmpty());
        });
    }
}
