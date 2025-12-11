package cz.cvut.fit.expensetracker.config;

import cz.cvut.fit.expensetracker.entity.*;
import cz.cvut.fit.expensetracker.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Objects;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class DataInitializerTest {
    @Mock
    private UserRepository userRepository;
    
    @Mock
    private PasswordEncoder passwordEncoder;
    
    @Mock
    private TagRepository tagRepository;
    
    @Mock
    private SourceRepository sourceRepository;
    
    @Mock
    private TransactionRepository transactionRepository;
    
    @Mock
    private UserFavoriteTagRepository userFavoriteTagRepository;
    
    @InjectMocks
    private DataInitializer dataInitializer;
    
    @Test
    void testRun_WithBothUsersExisting() {
        String demoUsername = "developer";
        String adminUsername = "admin";
        
        // Mock demo user (existing, no data needed)
        when(userRepository.existsByUsername(demoUsername)).thenReturn(true);
        User existingDemo = new User();
        existingDemo.setId(1L);
        assertNotNull(existingDemo);
        when(userRepository.findByUsername(demoUsername)).thenReturn(Optional.of(Objects.requireNonNull(existingDemo)));
        when(tagRepository.findByUserId(1L)).thenReturn(java.util.Collections.singletonList(new Tag()));
        
        // Mock admin user (existing)
        when(userRepository.existsByUsername(adminUsername)).thenReturn(true);
        User existingAdmin = new User();
        existingAdmin.setId(2L);
        assertNotNull(existingAdmin);
        when(userRepository.findByUsername(adminUsername)).thenReturn(Optional.of(Objects.requireNonNull(existingAdmin)));
        
        // Run should complete without errors
        assertDoesNotThrow(() -> dataInitializer.run());
        
        verify(userRepository).existsByUsername(demoUsername);
        verify(userRepository).existsByUsername(adminUsername);
    }
    
    @Test
    void testRun_WithNewDemoUser() {
        String demoUsername = "developer";
        String adminUsername = "admin";
        
        // Mock password encoder
        lenient().when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        
        // Mock demo user creation
        when(userRepository.existsByUsername(demoUsername)).thenReturn(false);
        User savedDemo = new User();
        savedDemo.setId(1L);
        assertNotNull(savedDemo);
        when(userRepository.save(any(User.class))).thenReturn(Objects.requireNonNull(savedDemo));
        
        // Mock admin user (existing)
        when(userRepository.existsByUsername(adminUsername)).thenReturn(true);
        User existingAdmin = new User();
        existingAdmin.setId(2L);
        assertNotNull(existingAdmin);
        when(userRepository.findByUsername(adminUsername)).thenReturn(Optional.of(Objects.requireNonNull(existingAdmin)));
        
        // Mock demo data initialization - use lenient for potentially unused stubs
        lenient().when(tagRepository.findByUserId(1L)).thenReturn(java.util.Collections.emptyList());
        lenient().when(tagRepository.saveAll(anyList())).thenAnswer(invocation -> Objects.requireNonNull((java.util.List<?>) invocation.getArgument(0)));
        lenient().when(sourceRepository.saveAll(anyList())).thenAnswer(invocation -> Objects.requireNonNull((java.util.List<?>) invocation.getArgument(0)));
        lenient().when(transactionRepository.saveAll(anyList())).thenAnswer(invocation -> Objects.requireNonNull((java.util.List<?>) invocation.getArgument(0)));
        lenient().when(userFavoriteTagRepository.save(any(UserFavoriteTag.class))).thenAnswer(invocation -> Objects.requireNonNull((UserFavoriteTag) invocation.getArgument(0)));
        
        assertDoesNotThrow(() -> dataInitializer.run());
        
        verify(userRepository).existsByUsername(demoUsername);
        verify(userRepository).save(any(User.class));
    }
}
