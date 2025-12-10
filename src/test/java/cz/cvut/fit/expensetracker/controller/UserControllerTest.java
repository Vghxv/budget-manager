package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.RegisterRequest;
import cz.cvut.fit.expensetracker.dto.UpdateUserRequest;
import cz.cvut.fit.expensetracker.dto.UserResponse;
import cz.cvut.fit.expensetracker.service.UserService;
import cz.cvut.fit.expensetracker.service.JwtService;
import cz.cvut.fit.expensetracker.exception.GlobalExceptionHandler;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Objects;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@WebMvcTest(UserController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class UserControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private UserService userService;
    
    @MockBean
    private JwtService jwtService;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    @Test
    @SuppressWarnings("null")
    void testRegister_Success() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("newuser");
        request.setEmail("new@example.com");
        request.setPassword("password123");
        
        UserResponse response = new UserResponse(1L, "newuser", "new@example.com", LocalDateTime.now(), 2);
        when(userService.register(any(RegisterRequest.class))).thenReturn(response);
        
        String responseJson = mockMvc.perform(post("/api/users")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andReturn()
                .getResponse()
                .getContentAsString();
        
        UserResponse actualResponse = objectMapper.readValue(responseJson, UserResponse.class);
        
        // Verify request data matches response data
        assertEquals(request.getUsername(), actualResponse.getUsername(), 
                "Username in request should match username in response");
        assertEquals(request.getEmail(), actualResponse.getEmail(), 
                "Email in request should match email in response");
        
        verify(userService).register(any(RegisterRequest.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testRegister_UsernameExists() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("existinguser");
        request.setEmail("new@example.com");
        request.setPassword("password123");
        
        when(userService.register(any(RegisterRequest.class)))
                .thenThrow(new IllegalArgumentException("Username already exists"));
        
        mockMvc.perform(post("/api/users")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Username already exists"));
    }
    
    @Test
    @SuppressWarnings("null")
    void testRegister_EmailExists() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("newuser");
        request.setEmail("existing@example.com");
        request.setPassword("password123");
        
        when(userService.register(any(RegisterRequest.class)))
                .thenThrow(new IllegalArgumentException("Email already exists"));
        
        mockMvc.perform(post("/api/users")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Email already exists"));
    }
    
    @Test
    @SuppressWarnings("null")
    void testRegister_InvalidEmail() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("newuser");
        request.setEmail("invalid-email");
        request.setPassword("password123");
        
        mockMvc.perform(post("/api/users")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.email").value("Email must be valid"));
        
        verify(userService, never()).register(any(RegisterRequest.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testRegister_ShortPassword() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("newuser");
        request.setEmail("new@example.com");
        request.setPassword("12345");
        
        mockMvc.perform(post("/api/users")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.password").value("Password must be at least 6 characters"));
        
        verify(userService, never()).register(any(RegisterRequest.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testRegister_ShortUsername() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("ab");
        request.setEmail("new@example.com");
        request.setPassword("password123");
        
        mockMvc.perform(post("/api/users")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.username").value("Username must be between 3 and 50 characters"));
        
        verify(userService, never()).register(any(RegisterRequest.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testRegister_MissingFields() throws Exception {
        RegisterRequest request = new RegisterRequest();
        // All fields are null/empty
        
        mockMvc.perform(post("/api/users")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest());
        
        verify(userService, never()).register(any(RegisterRequest.class));
    }
    
    @Test
    void testGetUser_Success() throws Exception {
        UserResponse response = new UserResponse(1L, "testuser", "test@example.com", LocalDateTime.now(), 2);
        when(userService.getProfile(1L)).thenReturn(response);
        
        mockMvc.perform(get("/api/users/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.username").value("testuser"));
        
        verify(userService).getProfile(1L);
    }
    
    @Test
    void testGetUser_NotFound() throws Exception {
        when(userService.getProfile(999L))
                .thenThrow(new IllegalArgumentException("User not found"));
        
        mockMvc.perform(get("/api/users/999"))
                .andExpect(status().isNotFound());
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateUser_Success() throws Exception {
        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("updateduser");
        request.setEmail("updated@example.com");
        
        UserResponse response = new UserResponse(1L, "updateduser", "updated@example.com", LocalDateTime.now(), 2);
        when(userService.updateProfile(eq(1L), any(UpdateUserRequest.class))).thenReturn(response);
        
        String responseJson = mockMvc.perform(put("/api/users/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("updateduser"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        
        UserResponse actualResponse = objectMapper.readValue(responseJson, UserResponse.class);
        
        // Verify request data matches response data
        assertEquals(request.getUsername(), actualResponse.getUsername(), 
                "Username in request should match username in response");
        assertEquals(request.getEmail(), actualResponse.getEmail(), 
                "Email in request should match email in response");
        
        verify(userService).updateProfile(eq(1L), any(UpdateUserRequest.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateUser_InvalidData() throws Exception {
        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("taken");
        request.setEmail("taken@example.com");
        
        when(userService.updateProfile(eq(1L), any(UpdateUserRequest.class)))
                .thenThrow(new IllegalArgumentException("Username already exists"));
        
        mockMvc.perform(put("/api/users/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest());
    }
    
    @Test
    void testDeleteUser_Success() throws Exception {
        doNothing().when(userService).deleteUser(1L);
        
        mockMvc.perform(delete("/api/users/1"))
                .andExpect(status().isNoContent());
        
        verify(userService).deleteUser(1L);
    }
    
    @Test
    void testDeleteUser_NotFound() throws Exception {
        doThrow(new IllegalArgumentException("User not found"))
                .when(userService).deleteUser(999L);
        
        mockMvc.perform(delete("/api/users/999"))
                .andExpect(status().isNotFound());
    }
}
