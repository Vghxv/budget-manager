package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.SourceRequest;
import cz.cvut.fit.expensetracker.dto.SourceResponse;
import cz.cvut.fit.expensetracker.service.SourceService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(SourceController.class)
class SourceControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private SourceService sourceService;
    
    @MockBean
    private UserArgumentResolver userArgumentResolver;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    @Test
    void testGetAllSources_Success() throws Exception {
        SourceResponse s1 = new SourceResponse(1L, 1L, "Debit Card", "card", "#3498DB", LocalDateTime.now());
        SourceResponse s2 = new SourceResponse(2L, 1L, "Cash", "money", "#27AE60", LocalDateTime.now());
        List<SourceResponse> sources = Arrays.asList(s1, s2);
        
        when(sourceService.getAllSources(1L)).thenReturn(sources);
        
        mockMvc.perform(get("/api/sources")
                .requestAttr("userId", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Debit Card"))
                .andExpect(jsonPath("$[1].name").value("Cash"));
    }
    
    @Test
    void testGetSourceById_Success() throws Exception {
        SourceResponse source = new SourceResponse(1L, 1L, "Debit Card", "card", "#3498DB", LocalDateTime.now());
        when(sourceService.getSourceById(1L, 1L)).thenReturn(source);
        
        mockMvc.perform(get("/api/sources/1")
                .requestAttr("userId", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Debit Card"));
    }
    
    @Test
    void testCreateSource_Success() throws Exception {
        SourceRequest request = new SourceRequest();
        request.setName("Credit Card");
        request.setIcon("credit-card");
        request.setColor("#E74C3C");
        
        SourceResponse response = new SourceResponse(1L, 1L, "Credit Card", "credit-card", "#E74C3C", LocalDateTime.now());
        when(sourceService.createSource(eq(1L), any(SourceRequest.class))).thenReturn(response);
        
        mockMvc.perform(post("/api/sources")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request))
                .requestAttr("userId", 1L))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Credit Card"))
                .andExpect(jsonPath("$.icon").value("credit-card"));
    }
    
    @Test
    void testUpdateSource_Success() throws Exception {
        SourceRequest request = new SourceRequest();
        request.setName("Updated Card");
        request.setColor("#FF0000");
        
        SourceResponse response = new SourceResponse(1L, 1L, "Updated Card", "card", "#FF0000", LocalDateTime.now());
        when(sourceService.updateSource(eq(1L), eq(1L), any(SourceRequest.class))).thenReturn(response);
        
        mockMvc.perform(put("/api/sources/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request))
                .requestAttr("userId", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Card"));
    }
    
    @Test
    void testDeleteSource_Success() throws Exception {
        doNothing().when(sourceService).deleteSource(1L, 1L);
        
        mockMvc.perform(delete("/api/sources/1")
                .requestAttr("userId", 1L))
                .andExpect(status().isNoContent());
        
        verify(sourceService).deleteSource(1L, 1L);
    }
}
