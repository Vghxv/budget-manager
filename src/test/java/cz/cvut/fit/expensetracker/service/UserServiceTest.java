package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.RegisterRequest;
import cz.cvut.fit.expensetracker.dto.UpdateUserRequest;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.entity.UserRole;
import cz.cvut.fit.expensetracker.exception.InvalidCredentialsException;
import cz.cvut.fit.expensetracker.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock
    private UserRepository userRepository;
    
    @Mock
    private PasswordEncoder passwordEncoder;
    
    @Mock
    private JwtService jwtService;
    
    @InjectMocks
    private UserService userService;
    
    private User testUser;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setPasswordHash("encodedPassword");
        testUser.setRole(UserRole.USER); // Default user role
    }
    
    @Test
    @SuppressWarnings("null")
    void testRegister_Success() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("newuser");
        request.setEmail("new@example.com");
        request.setPassword("password123");
        
        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(userRepository.existsByEmail("new@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(1L);
            user.setRole(UserRole.USER); // Should be set to default user role
            return user;
        });
        
        var result = userService.register(request);
        
        assertNotNull(result);
        assertEquals(UserRole.USER.getValue(), result.getRole()); // Should default to user role
        verify(userRepository).save(any(User.class));
    }
    
    @Test
    void testRegister_UsernameExists() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("testuser");
        request.setEmail("new@example.com");
        request.setPassword("password123");
        
        when(userRepository.existsByUsername("testuser")).thenReturn(true);
        
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> userService.register(request));
        assertEquals("Username already exists", exception.getMessage());
    }
    
    @Test
    void testRegister_EmailExists() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("newuser");
        request.setEmail("test@example.com");
        request.setPassword("password123");
        
        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(userRepository.existsByEmail("test@example.com")).thenReturn(true);
        
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> userService.register(request));
        assertEquals("Email already exists", exception.getMessage());
    }
    
    @Test
    void testLogin_Success() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);
        when(jwtService.generateToken("testuser", 1L, UserRole.USER.getValue())).thenReturn("token123");
        
        var result = userService.login("testuser", "password123");
        
        assertNotNull(result);
        assertEquals("token123", result.getToken());
        assertEquals(UserRole.USER.getValue(), result.getUser().getRole());
    }
    
    @Test
    void testLogin_InvalidCredentials() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.empty());
        
        InvalidCredentialsException exception = assertThrows(InvalidCredentialsException.class, () -> userService.login("testuser", "wrong"));
        assertEquals("Invalid credentials", exception.getMessage());
    }
    
    @Test
    void testLogin_InvalidPassword() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("wrong", "encodedPassword")).thenReturn(false);
        
        InvalidCredentialsException exception = assertThrows(InvalidCredentialsException.class, () -> userService.login("testuser", "wrong"));
        assertEquals("Invalid credentials", exception.getMessage());
    }
    
    @Test
    void testGetProfile_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        
        var result = userService.getProfile(1L);
        
        assertNotNull(result);
        assertEquals("testuser", result.getUsername());
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateProfile_Success() {
        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("updateduser");
        request.setEmail("updated@example.com");
        
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(userRepository.existsByUsername("updateduser")).thenReturn(false);
        when(userRepository.existsByEmail("updated@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenReturn(testUser);
        
        var result = userService.updateProfile(1L, request);
        
        assertNotNull(result);
        verify(userRepository).save(any(User.class));
    }
}

