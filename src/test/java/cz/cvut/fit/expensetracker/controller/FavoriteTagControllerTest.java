package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.service.FavoriteTagService;
import cz.cvut.fit.expensetracker.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(FavoriteTagController.class)
@AutoConfigureMockMvc(addFilters = false)
class FavoriteTagControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private FavoriteTagService favoriteTagService;
    
    @MockBean
    private JwtService jwtService;
    
    @Test
    void testGetFavoriteTags_Success() throws Exception {
        TagResponse tag1 = new TagResponse(1L, 1L, "Groceries", Tag.TagType.EXPENSE, "#FF5733", "cart", LocalDateTime.now());
        TagResponse tag2 = new TagResponse(2L, 1L, "Transport", Tag.TagType.EXPENSE, "#3498DB", "bus", LocalDateTime.now());
        List<TagResponse> favorites = Arrays.asList(tag1, tag2);
        
        when(favoriteTagService.getFavoriteTags(1L)).thenReturn(favorites);
        
        mockMvc.perform(get("/api/users/1/favorites"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Groceries"))
                .andExpect(jsonPath("$[1].name").value("Transport"));
        
        verify(favoriteTagService).getFavoriteTags(1L);
    }
    
    @Test
    void testGetFavoriteTags_UserNotFound() throws Exception {
        when(favoriteTagService.getFavoriteTags(999L))
                .thenThrow(new IllegalArgumentException("User not found"));
        
        mockMvc.perform(get("/api/users/999/favorites"))
                .andExpect(status().isNotFound());
    }
    
    @Test
    void testAddFavoriteTag_Success() throws Exception {
        TagResponse tag = new TagResponse(1L, 1L, "Groceries", Tag.TagType.EXPENSE, "#FF5733", "cart", LocalDateTime.now());
        when(favoriteTagService.addFavoriteTag(1L, 1L)).thenReturn(tag);
        
        mockMvc.perform(post("/api/users/1/favorites/1"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Groceries"));
        
        verify(favoriteTagService).addFavoriteTag(1L, 1L);
    }
    
    @Test
    void testAddFavoriteTag_TagNotFound() throws Exception {
        when(favoriteTagService.addFavoriteTag(1L, 999L))
                .thenThrow(new IllegalArgumentException("Tag not found"));
        
        mockMvc.perform(post("/api/users/1/favorites/999"))
                .andExpect(status().isNotFound());
    }
    
    @Test
    void testRemoveFavoriteTag_Success() throws Exception {
        doNothing().when(favoriteTagService).removeFavoriteTag(1L, 1L);
        
        mockMvc.perform(delete("/api/users/1/favorites/1"))
                .andExpect(status().isNoContent());
        
        verify(favoriteTagService).removeFavoriteTag(1L, 1L);
    }
    
    @Test
    void testRemoveFavoriteTag_NotFound() throws Exception {
        doThrow(new IllegalArgumentException("Favorite not found"))
                .when(favoriteTagService).removeFavoriteTag(1L, 999L);
        
        mockMvc.perform(delete("/api/users/1/favorites/999"))
                .andExpect(status().isNotFound());
    }
}
