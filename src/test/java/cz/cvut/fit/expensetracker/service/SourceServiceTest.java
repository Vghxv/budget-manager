package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.SourceRequest;
import cz.cvut.fit.expensetracker.dto.SourceResponse;
import cz.cvut.fit.expensetracker.entity.Source;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.repository.SourceRepository;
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
class SourceServiceTest {
    @Mock
    private SourceRepository sourceRepository;
    
    @Mock
    private UserRepository userRepository;
    
    @InjectMocks
    private SourceService sourceService;
    
    private User testUser;
    private Source testSource;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        
        testSource = new Source();
        testSource.setId(1L);
        testSource.setUser(testUser);
        testSource.setName("Debit Card");
        testSource.setIcon("card");
        testSource.setColor("#3498DB");
    }
    
    @Test
    void testGetAllSources() {
        when(sourceRepository.findByUserId(1L)).thenReturn(Arrays.asList(testSource));
        
        List<SourceResponse> result = sourceService.getAllSources(1L);
        
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Debit Card", result.get(0).getName());
        verify(sourceRepository).findByUserId(1L);
    }
    
    @Test
    void testGetSourceById_Success() {
        when(sourceRepository.findById(1L)).thenReturn(Optional.of(testSource));
        
        SourceResponse result = sourceService.getSourceById(1L, 1L);
        
        assertNotNull(result);
        assertEquals("Debit Card", result.getName());
    }
    
    @Test
    void testGetSourceById_NotFound() {
        when(sourceRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> sourceService.getSourceById(1L, 999L));
    }
    
    @Test
    void testGetSourceById_WrongUser() {
        User otherUser = new User();
        otherUser.setId(2L);
        testSource.setUser(otherUser);
        
        when(sourceRepository.findById(1L)).thenReturn(Optional.of(testSource));
        
        assertThrows(IllegalArgumentException.class, 
                () -> sourceService.getSourceById(1L, 1L));
    }
    
    @Test
    @SuppressWarnings("null")
    void testCreateSource_Success() {
        SourceRequest request = new SourceRequest();
        request.setName("Cash");
        request.setIcon("money");
        request.setColor("#27AE60");
        
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(sourceRepository.save(any(Source.class))).thenReturn(testSource);
        
        SourceResponse result = sourceService.createSource(1L, request);
        
        assertNotNull(result);
        verify(sourceRepository).save(any(Source.class));
    }
    
    @Test
    void testCreateSource_UserNotFound() {
        SourceRequest request = new SourceRequest();
        when(userRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> sourceService.createSource(999L, request));
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateSource_Success() {
        SourceRequest request = new SourceRequest();
        request.setName("Updated Card");
        request.setIcon("card");
        request.setColor("#FF0000");
        
        when(sourceRepository.findById(1L)).thenReturn(Optional.of(testSource));
        when(sourceRepository.save(any(Source.class))).thenReturn(testSource);
        
        SourceResponse result = sourceService.updateSource(1L, 1L, request);
        
        assertNotNull(result);
        verify(sourceRepository).save(any(Source.class));
    }
    
    @Test
    void testDeleteSource_Success() {
        when(sourceRepository.existsByIdAndUserId(1L, 1L)).thenReturn(true);
        
        sourceService.deleteSource(1L, 1L);
        
        verify(sourceRepository).deleteById(1L);
    }
    
    @Test
    void testDeleteSource_NotFound() {
        when(sourceRepository.existsByIdAndUserId(999L, 1L)).thenReturn(false);
        
        assertThrows(IllegalArgumentException.class, 
                () -> sourceService.deleteSource(1L, 999L));
    }
}
