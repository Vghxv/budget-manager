package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TagRequest;
import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.service.TagService;
import cz.cvut.fit.expensetracker.service.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@WebMvcTest(TagController.class)
@AutoConfigureMockMvc(addFilters = false)
class TagControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private TagService tagService;
    
    @MockBean
    private JwtService jwtService;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    @Test
    void testGetAllTags_Success() throws Exception {
        TagResponse tag1 = new TagResponse(1L, 1L, "Groceries", Tag.TagType.EXPENSE, "#FF5733", "cart", LocalDateTime.now());
        TagResponse tag2 = new TagResponse(2L, 1L, "Salary", Tag.TagType.INCOME, "#00FF00", "money", LocalDateTime.now());
        List<TagResponse> tags = Arrays.asList(tag1, tag2);
        
        when(tagService.getAllTags(1L)).thenReturn(tags);
        
        mockMvc.perform(get("/api/users/1/tags"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Groceries"))
                .andExpect(jsonPath("$[1].name").value("Salary"));
        
        verify(tagService).getAllTags(1L);
    }
    
    @Test
    void testGetTagsByType_Expense() throws Exception {
        TagResponse tag1 = new TagResponse(1L, 1L, "Groceries", Tag.TagType.EXPENSE, "#FF5733", "cart", LocalDateTime.now());
        List<TagResponse> tags = Arrays.asList(tag1);
        
        when(tagService.getTagsByType(1L, Tag.TagType.EXPENSE)).thenReturn(tags);
        
        mockMvc.perform(get("/api/users/1/tags?type=EXPENSE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].type").value("EXPENSE"));
        
        verify(tagService).getTagsByType(1L, Tag.TagType.EXPENSE);
    }
    
    @Test
    void testGetTagById_Success() throws Exception {
        TagResponse tag = new TagResponse(1L, 1L, "Groceries", Tag.TagType.EXPENSE, "#FF5733", "cart", LocalDateTime.now());
        when(tagService.getTagById(1L, 1L)).thenReturn(tag);
        
        mockMvc.perform(get("/api/users/1/tags/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Groceries"));
        
        verify(tagService).getTagById(1L, 1L);
    }
    
    @Test
    void testGetTagById_NotFound() throws Exception {
        when(tagService.getTagById(1L, 999L))
                .thenThrow(new IllegalArgumentException("Tag not found"));
        
        mockMvc.perform(get("/api/users/1/tags/999"))
                .andExpect(status().isNotFound());
    }
    
    @Test
    @SuppressWarnings("null")
    void testCreateTag_Success() throws Exception {
        TagRequest request = new TagRequest();
        request.setName("Entertainment");
        request.setType(Tag.TagType.EXPENSE);
        request.setColor("#9B59B6");
        request.setIcon("film");
        
        TagResponse response = new TagResponse(1L, 1L, "Entertainment", Tag.TagType.EXPENSE, "#9B59B6", "film", LocalDateTime.now());
        when(tagService.createTag(eq(1L), any(TagRequest.class))).thenReturn(response);
        
        String responseJson = mockMvc.perform(post("/api/users/1/tags")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Entertainment"))
                .andExpect(jsonPath("$.type").value("EXPENSE"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        
        TagResponse actualResponse = objectMapper.readValue(responseJson, TagResponse.class);
        
        // Verify request data matches response data
        assertEquals(request.getName(), actualResponse.getName(), 
                "Name in request should match name in response");
        assertEquals(request.getType(), actualResponse.getType(), 
                "Type in request should match type in response");
        assertEquals(request.getColor(), actualResponse.getColor(), 
                "Color in request should match color in response");
        assertEquals(request.getIcon(), actualResponse.getIcon(), 
                "Icon in request should match icon in response");
        
        verify(tagService).createTag(eq(1L), any(TagRequest.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testCreateTag_InvalidData() throws Exception {
        TagRequest request = new TagRequest();
        request.setName("");
        request.setType(Tag.TagType.EXPENSE);
        
        when(tagService.createTag(eq(1L), any(TagRequest.class)))
                .thenThrow(new IllegalArgumentException("Invalid tag data"));
        
        mockMvc.perform(post("/api/users/1/tags")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest());
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateTag_Success() throws Exception {
        TagRequest request = new TagRequest();
        request.setName("Updated Tag");
        request.setType(Tag.TagType.EXPENSE);
        request.setColor("#FF0000");
        request.setIcon("cart");
        
        TagResponse response = new TagResponse(1L, 1L, "Updated Tag", Tag.TagType.EXPENSE, "#FF0000", "cart", LocalDateTime.now());
        when(tagService.updateTag(eq(1L), eq(1L), any(TagRequest.class))).thenReturn(response);
        
        String responseJson = mockMvc.perform(put("/api/users/1/tags/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Tag"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        
        TagResponse actualResponse = objectMapper.readValue(responseJson, TagResponse.class);
        
        // Verify request data matches response data
        assertEquals(request.getName(), actualResponse.getName(), 
                "Name in request should match name in response");
        assertEquals(request.getType(), actualResponse.getType(), 
                "Type in request should match type in response");
        assertEquals(request.getColor(), actualResponse.getColor(), 
                "Color in request should match color in response");
        assertEquals(request.getIcon(), actualResponse.getIcon(), 
                "Icon in request should match icon in response");
        
        verify(tagService).updateTag(eq(1L), eq(1L), any(TagRequest.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateTag_NotFound() throws Exception {
        TagRequest request = new TagRequest();
        request.setName("Updated");
        request.setType(Tag.TagType.EXPENSE);
        request.setColor("#FF0000");
        request.setIcon("cart");
        
        when(tagService.updateTag(eq(1L), eq(999L), any(TagRequest.class)))
                .thenThrow(new IllegalArgumentException("Tag not found"));
        
        mockMvc.perform(put("/api/users/1/tags/999")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isNotFound());
    }
    
    @Test
    void testDeleteTag_Success() throws Exception {
        doNothing().when(tagService).deleteTag(1L, 1L);
        
        mockMvc.perform(delete("/api/users/1/tags/1"))
                .andExpect(status().isNoContent());
        
        verify(tagService).deleteTag(1L, 1L);
    }
    
    @Test
    void testDeleteTag_NotFound() throws Exception {
        doThrow(new IllegalArgumentException("Tag not found"))
                .when(tagService).deleteTag(1L, 999L);
        
        mockMvc.perform(delete("/api/users/1/tags/999"))
                .andExpect(status().isNotFound());
    }
}
