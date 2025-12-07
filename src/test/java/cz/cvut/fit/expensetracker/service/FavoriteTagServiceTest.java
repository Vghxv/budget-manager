package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.entity.UserFavoriteTag;
import cz.cvut.fit.expensetracker.repository.TagRepository;
import cz.cvut.fit.expensetracker.repository.UserFavoriteTagRepository;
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
class FavoriteTagServiceTest {
    @Mock
    private UserFavoriteTagRepository favoriteTagRepository;
    
    @Mock
    private UserRepository userRepository;
    
    @Mock
    private TagRepository tagRepository;
    
    @InjectMocks
    private FavoriteTagService favoriteTagService;
    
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
    }
    
    @Test
    void testGetFavoriteTags() {
        when(favoriteTagRepository.findTagsByUserId(1L))
                .thenReturn(Arrays.asList(testTag));
        
        List<TagResponse> result = favoriteTagService.getFavoriteTags(1L);
        
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Groceries", result.get(0).getName());
        verify(favoriteTagRepository).findTagsByUserId(1L);
    }
    
    @Test
    @SuppressWarnings("null")
    void testAddFavoriteTag_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(testTag));
        when(favoriteTagRepository.existsByUserIdAndTagId(1L, 1L)).thenReturn(false);
        UserFavoriteTag savedFavorite = new UserFavoriteTag();
        when(favoriteTagRepository.save(any(UserFavoriteTag.class)))
                .thenReturn(savedFavorite);
        
        TagResponse result = favoriteTagService.addFavoriteTag(1L, 1L);
        
        assertNotNull(result);
        assertEquals("Groceries", result.getName());
        verify(favoriteTagRepository).save(any(UserFavoriteTag.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testAddFavoriteTag_AlreadyExists() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(testTag));
        when(favoriteTagRepository.existsByUserIdAndTagId(1L, 1L)).thenReturn(true);
        
        TagResponse result = favoriteTagService.addFavoriteTag(1L, 1L);
        
        assertNotNull(result);
        verify(favoriteTagRepository, never()).save(any(UserFavoriteTag.class));
    }
    
    @Test
    void testAddFavoriteTag_UserNotFound() {
        when(userRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> favoriteTagService.addFavoriteTag(999L, 1L));
    }
    
    @Test
    void testAddFavoriteTag_TagNotFound() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(tagRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> favoriteTagService.addFavoriteTag(1L, 999L));
    }
    
    @Test
    void testAddFavoriteTag_WrongUser() {
        User otherUser = new User();
        otherUser.setId(2L);
        testTag.setUser(otherUser);
        
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(testTag));
        
        assertThrows(IllegalArgumentException.class, 
                () -> favoriteTagService.addFavoriteTag(1L, 1L));
    }
    
    @Test
    void testRemoveFavoriteTag_Success() {
        when(favoriteTagRepository.existsByUserIdAndTagId(1L, 1L)).thenReturn(true);
        
        favoriteTagService.removeFavoriteTag(1L, 1L);
        
        verify(favoriteTagRepository).deleteByUserIdAndTagId(1L, 1L);
    }
    
    @Test
    void testRemoveFavoriteTag_NotFound() {
        when(favoriteTagRepository.existsByUserIdAndTagId(1L, 999L)).thenReturn(false);
        
        assertThrows(IllegalArgumentException.class, 
                () -> favoriteTagService.removeFavoriteTag(1L, 999L));
    }
}
