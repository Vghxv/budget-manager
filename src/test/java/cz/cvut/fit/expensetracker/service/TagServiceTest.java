package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.TagRequest;
import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.repository.TagRepository;
import cz.cvut.fit.expensetracker.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TagServiceTest {
    @Mock
    private TagRepository tagRepository;
    
    @Mock
    private UserRepository userRepository;
    
    @InjectMocks
    private TagService tagService;
    
    private User testUser;
    private Tag testTag;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        
        testTag = new Tag();
        testTag.setId(1L);
        testTag.setUser(testUser);
        testTag.setName("Groceries");
        testTag.setType(Tag.TagType.EXPENSE);
        testTag.setColor("#FF5733");
        testTag.setIcon("cart");
    }
    
    @Test
    void testGetAllTags() {
        when(tagRepository.findByUserId(1L)).thenReturn(Arrays.asList(testTag));
        
        List<TagResponse> result = tagService.getAllTags(1L);
        
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Groceries", result.get(0).getName());
        verify(tagRepository).findByUserId(1L);
    }
    
    @Test
    void testGetTagsByType() {
        when(tagRepository.findByUserIdAndType(1L, Tag.TagType.EXPENSE))
                .thenReturn(Arrays.asList(testTag));
        
        List<TagResponse> result = tagService.getTagsByType(1L, Tag.TagType.EXPENSE);
        
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(Tag.TagType.EXPENSE, result.get(0).getType());
        verify(tagRepository).findByUserIdAndType(1L, Tag.TagType.EXPENSE);
    }
    
    @Test
    void testGetTagById_Success() {
        when(tagRepository.findById(1L)).thenReturn(Optional.of(testTag));
        
        TagResponse result = tagService.getTagById(1L, 1L);
        
        assertNotNull(result);
        assertEquals("Groceries", result.getName());
    }
    
    @Test
    void testGetTagById_NotFound() {
        when(tagRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> tagService.getTagById(1L, 999L));
    }
    
    @Test
    void testGetTagById_WrongUser() {
        User otherUser = new User();
        otherUser.setId(2L);
        testTag.setUser(otherUser);
        
        when(tagRepository.findById(1L)).thenReturn(Optional.of(testTag));
        
        assertThrows(IllegalArgumentException.class, 
                () -> tagService.getTagById(1L, 1L));
    }
    
    @Test
    @SuppressWarnings("null")
    void testCreateTag_Success() {
        TagRequest request = new TagRequest();
        request.setName("Entertainment");
        request.setType(Tag.TagType.EXPENSE);
        request.setColor("#9B59B6");
        request.setIcon("film");
        
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(tagRepository.save(any(Tag.class))).thenReturn(testTag);
        
        TagResponse result = tagService.createTag(1L, request);
        
        assertNotNull(result);
        verify(tagRepository).save(any(Tag.class));
    }
    
    @Test
    void testCreateTag_UserNotFound() {
        TagRequest request = new TagRequest();
        when(userRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> tagService.createTag(999L, request));
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateTag_Success() {
        TagRequest request = new TagRequest();
        request.setName("Updated");
        request.setType(Tag.TagType.EXPENSE);
        request.setColor("#FF0000");
        request.setIcon("cart");
        
        when(tagRepository.findById(1L)).thenReturn(Optional.of(testTag));
        when(tagRepository.save(any(Tag.class))).thenReturn(testTag);
        
        TagResponse result = tagService.updateTag(1L, 1L, request);
        
        assertNotNull(result);
        verify(tagRepository).save(any(Tag.class));
    }
    
    @Test
    void testDeleteTag_Success() {
        when(tagRepository.existsByIdAndUserId(1L, 1L)).thenReturn(true);
        
        tagService.deleteTag(1L, 1L);
        
        verify(tagRepository).deleteById(1L);
    }
    
    @Test
    void testDeleteTag_NotFound() {
        when(tagRepository.existsByIdAndUserId(999L, 1L)).thenReturn(false);
        
        assertThrows(IllegalArgumentException.class, 
                () -> tagService.deleteTag(1L, 999L));
    }
}
