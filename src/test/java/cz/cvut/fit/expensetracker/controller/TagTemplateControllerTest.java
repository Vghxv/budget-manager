package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TagTemplateResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.service.TagTemplateService;
import cz.cvut.fit.expensetracker.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TagTemplateController.class)
@AutoConfigureMockMvc(addFilters = false)
class TagTemplateControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private TagTemplateService tagTemplateService;
    
    @MockBean
    private JwtService jwtService;
    
    @Test
    void testGetAllTemplates_Success() throws Exception {
        TagTemplateResponse t1 = new TagTemplateResponse(1L, "Groceries", Tag.TagType.EXPENSE, "#FF5733", "cart", "Food and groceries");
        TagTemplateResponse t2 = new TagTemplateResponse(2L, "Salary", Tag.TagType.INCOME, "#00FF00", "money", "Monthly income");
        List<TagTemplateResponse> templates = Arrays.asList(t1, t2);
        
        when(tagTemplateService.getAllTemplates()).thenReturn(templates);
        
        mockMvc.perform(get("/api/tag-templates"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Groceries"))
                .andExpect(jsonPath("$[1].name").value("Salary"));
        
        verify(tagTemplateService).getAllTemplates();
    }
    
    @Test
    void testGetTemplatesByType_Expense() throws Exception {
        TagTemplateResponse t1 = new TagTemplateResponse(1L, "Groceries", Tag.TagType.EXPENSE, "#FF5733", "cart", "Food");
        TagTemplateResponse t2 = new TagTemplateResponse(2L, "Transport", Tag.TagType.EXPENSE, "#3498DB", "bus", "Travel");
        List<TagTemplateResponse> templates = Arrays.asList(t1, t2);
        
        when(tagTemplateService.getTemplatesByType(Tag.TagType.EXPENSE)).thenReturn(templates);
        
        mockMvc.perform(get("/api/tag-templates?type=EXPENSE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].type").value("EXPENSE"))
                .andExpect(jsonPath("$[1].type").value("EXPENSE"));
        
        verify(tagTemplateService).getTemplatesByType(Tag.TagType.EXPENSE);
    }
    
    @Test
    void testGetTemplatesByType_Income() throws Exception {
        TagTemplateResponse t1 = new TagTemplateResponse(1L, "Salary", Tag.TagType.INCOME, "#00FF00", "money", "Monthly income");
        List<TagTemplateResponse> templates = Arrays.asList(t1);
        
        when(tagTemplateService.getTemplatesByType(Tag.TagType.INCOME)).thenReturn(templates);
        
        mockMvc.perform(get("/api/tag-templates?type=INCOME"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].type").value("INCOME"));
        
        verify(tagTemplateService).getTemplatesByType(Tag.TagType.INCOME);
    }
}
