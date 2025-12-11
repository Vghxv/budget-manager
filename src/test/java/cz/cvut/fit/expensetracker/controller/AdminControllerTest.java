package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.*;
import cz.cvut.fit.expensetracker.entity.UserRole;
import cz.cvut.fit.expensetracker.security.UserPrincipal;
import cz.cvut.fit.expensetracker.service.AdminService;
import cz.cvut.fit.expensetracker.service.JwtService;
import cz.cvut.fit.expensetracker.exception.GlobalExceptionHandler;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@WebMvcTest(AdminController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class AdminControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private AdminService adminService;
    
    @MockBean
    private JwtService jwtService;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    private UserPrincipal adminPrincipal;
    private UserPrincipal userPrincipal;
    
    @BeforeEach
    void setUp() {
        adminPrincipal = new UserPrincipal(1L, "admin", UserRole.ADMINISTRATOR.getValue());
        userPrincipal = new UserPrincipal(2L, "user", UserRole.USER.getValue());
        SecurityContextHolder.clearContext();
    }
    
    private void setAdminAuthentication() {
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        Authentication auth = mock(Authentication.class);
        when(auth.getPrincipal()).thenReturn(adminPrincipal);
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
    }
    
    private void setUserAuthentication() {
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        Authentication auth = mock(Authentication.class);
        when(auth.getPrincipal()).thenReturn(userPrincipal);
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
    }
    
    // User management tests
    @Test
    @SuppressWarnings("null")
    void testGetAllUsers_Success() throws Exception {
        setAdminAuthentication();
        UserResponse user1 = new UserResponse(1L, "user1", "user1@test.com", LocalDateTime.now(), 2);
        UserResponse user2 = new UserResponse(2L, "user2", "user2@test.com", LocalDateTime.now(), 2);
        List<UserResponse> users = Arrays.asList(user1, user2);
        
        when(adminService.getAllUsers()).thenReturn(users);
        
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2));
        
        verify(adminService).getAllUsers();
    }
    
    @Test
    void testGetAllUsers_Forbidden() throws Exception {
        setUserAuthentication();
        
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isForbidden());
        
        verify(adminService, never()).getAllUsers();
    }
    
    @Test
    void testGetAllUsers_NoAuth() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isForbidden());
        
        verify(adminService, never()).getAllUsers();
    }
    
    @Test
    void testGetUserById_Success() throws Exception {
        setAdminAuthentication();
        UserResponse user = new UserResponse(1L, "user1", "user1@test.com", LocalDateTime.now(), 2);
        
        when(adminService.getUserById(1L)).thenReturn(user);
        
        mockMvc.perform(get("/api/admin/users/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.username").value("user1"));
        
        verify(adminService).getUserById(1L);
    }
    
    @Test
    void testGetUserById_NotFound() throws Exception {
        setAdminAuthentication();
        
        when(adminService.getUserById(999L))
                .thenThrow(new IllegalArgumentException("User not found"));
        
        mockMvc.perform(get("/api/admin/users/999"))
                .andExpect(status().isNotFound());
    }
    
    @Test
    void testGetUserById_Forbidden() throws Exception {
        setUserAuthentication();
        
        mockMvc.perform(get("/api/admin/users/1"))
                .andExpect(status().isForbidden());
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateUser_Success() throws Exception {
        setAdminAuthentication();
        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("updateduser");
        request.setEmail("updated@test.com");
        UserResponse response = new UserResponse(1L, "updateduser", "updated@test.com", LocalDateTime.now(), 2);
        
        when(adminService.updateUser(eq(1L), any(UpdateUserRequest.class))).thenReturn(response);
        
        mockMvc.perform(put("/api/admin/users/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("updateduser"));
        
        verify(adminService).updateUser(eq(1L), any(UpdateUserRequest.class));
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateUser_BadRequest() throws Exception {
        setAdminAuthentication();
        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("taken");
        request.setEmail("taken@test.com");
        
        when(adminService.updateUser(eq(1L), any(UpdateUserRequest.class)))
                .thenThrow(new IllegalArgumentException("Username already exists"));
        
        mockMvc.perform(put("/api/admin/users/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isBadRequest());
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateUserRole_Success() throws Exception {
        setAdminAuthentication();
        UserResponse response = new UserResponse(1L, "user1", "user1@test.com", LocalDateTime.now(), 0);
        
        when(adminService.updateUserRole(1L, 0)).thenReturn(response);
        
        mockMvc.perform(put("/api/admin/users/1/role")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content("0"))
                .andExpect(status().isOk());
        
        verify(adminService).updateUserRole(1L, 0);
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateUserRole_BadRequest() throws Exception {
        setAdminAuthentication();
        
        when(adminService.updateUserRole(1L, 99))
                .thenThrow(new IllegalArgumentException("Invalid role"));
        
        mockMvc.perform(put("/api/admin/users/1/role")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content("99"))
                .andExpect(status().isBadRequest());
    }
    
    @Test
    void testDeleteUser_Success() throws Exception {
        setAdminAuthentication();
        doNothing().when(adminService).deleteUser(1L);
        
        mockMvc.perform(delete("/api/admin/users/1"))
                .andExpect(status().isNoContent());
        
        verify(adminService).deleteUser(1L);
    }
    
    @Test
    void testDeleteUser_NotFound() throws Exception {
        setAdminAuthentication();
        
        doThrow(new IllegalArgumentException("User not found"))
                .when(adminService).deleteUser(999L);
        
        mockMvc.perform(delete("/api/admin/users/999"))
                .andExpect(status().isNotFound());
    }
    
    // Tag management tests
    @Test
    void testGetAllTags_Success() throws Exception {
        setAdminAuthentication();
        TagResponse tag1 = new TagResponse(1L, 1L, "Tag1", null, "#000000", "📌", null);
        TagResponse tag2 = new TagResponse(2L, 1L, "Tag2", null, "#FFFFFF", "🏷️", null);
        List<TagResponse> tags = Arrays.asList(tag1, tag2);
        
        when(adminService.getAllTags()).thenReturn(tags);
        
        mockMvc.perform(get("/api/admin/tags"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2));
        
        verify(adminService).getAllTags();
    }
    
    @Test
    void testGetTagById_Success() throws Exception {
        setAdminAuthentication();
        TagResponse tag = new TagResponse(1L, 1L, "Tag1", null, "#000000", "📌", null);
        
        when(adminService.getTagById(1L)).thenReturn(tag);
        
        mockMvc.perform(get("/api/admin/tags/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Tag1"));
        
        verify(adminService).getTagById(1L);
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateTag_Success() throws Exception {
        setAdminAuthentication();
        TagRequest request = new TagRequest();
        request.setName("UpdatedTag");
        request.setType(cz.cvut.fit.expensetracker.entity.Tag.TagType.EXPENSE);
        request.setColor("#FF0000");
        request.setIcon("🔴");
        TagResponse response = new TagResponse(1L, 1L, "UpdatedTag", 
                cz.cvut.fit.expensetracker.entity.Tag.TagType.EXPENSE, "#FF0000", "🔴", null);
        
        when(adminService.updateTag(eq(1L), any(TagRequest.class))).thenReturn(response);
        
        mockMvc.perform(put("/api/admin/tags/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("UpdatedTag"));
        
        verify(adminService).updateTag(eq(1L), any(TagRequest.class));
    }
    
    @Test
    void testDeleteTag_Success() throws Exception {
        setAdminAuthentication();
        doNothing().when(adminService).deleteTag(1L);
        
        mockMvc.perform(delete("/api/admin/tags/1"))
                .andExpect(status().isNoContent());
        
        verify(adminService).deleteTag(1L);
    }
    
    // Source management tests
    @Test
    void testGetAllSources_Success() throws Exception {
        setAdminAuthentication();
        SourceResponse source1 = new SourceResponse(1L, 1L, "Source1", "💰", "#000000", null);
        SourceResponse source2 = new SourceResponse(2L, 1L, "Source2", "💵", "#FFFFFF", null);
        List<SourceResponse> sources = Arrays.asList(source1, source2);
        
        when(adminService.getAllSources()).thenReturn(sources);
        
        mockMvc.perform(get("/api/admin/sources"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2));
        
        verify(adminService).getAllSources();
    }
    
    @Test
    void testGetSourceById_Success() throws Exception {
        setAdminAuthentication();
        SourceResponse source = new SourceResponse(1L, 1L, "Source1", "💰", "#000000", null);
        
        when(adminService.getSourceById(1L)).thenReturn(source);
        
        mockMvc.perform(get("/api/admin/sources/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Source1"));
        
        verify(adminService).getSourceById(1L);
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateSource_Success() throws Exception {
        setAdminAuthentication();
        SourceRequest request = new SourceRequest();
        request.setName("UpdatedSource");
        request.setIcon("💳");
        request.setColor("#00FF00");
        SourceResponse response = new SourceResponse(1L, 1L, "UpdatedSource", "💳", "#00FF00", null);
        
        when(adminService.updateSource(eq(1L), any(SourceRequest.class))).thenReturn(response);
        
        mockMvc.perform(put("/api/admin/sources/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("UpdatedSource"));
        
        verify(adminService).updateSource(eq(1L), any(SourceRequest.class));
    }
    
    @Test
    void testDeleteSource_Success() throws Exception {
        setAdminAuthentication();
        doNothing().when(adminService).deleteSource(1L);
        
        mockMvc.perform(delete("/api/admin/sources/1"))
                .andExpect(status().isNoContent());
        
        verify(adminService).deleteSource(1L);
    }
    
    // Transaction management tests
    @Test
    void testGetAllTransactions_Success() throws Exception {
        setAdminAuthentication();
        TransactionResponse tx1 = new TransactionResponse(1L, 1L, Arrays.asList(1L), 1L, new BigDecimal("100.00"), 
                "Transaction1", "Description1", LocalDate.now(), null);
        TransactionResponse tx2 = new TransactionResponse(2L, 1L, Arrays.asList(1L), 1L, new BigDecimal("200.00"), 
                "Transaction2", "Description2", LocalDate.now(), null);
        List<TransactionResponse> transactions = Arrays.asList(tx1, tx2);
        
        when(adminService.getAllTransactions()).thenReturn(transactions);
        
        mockMvc.perform(get("/api/admin/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2));
        
        verify(adminService).getAllTransactions();
    }
    
    @Test
    void testGetTransactionById_Success() throws Exception {
        setAdminAuthentication();
        TransactionResponse tx = new TransactionResponse(1L, 1L, Arrays.asList(1L), 1L, new BigDecimal("100.00"), 
                "Transaction1", "Description1", LocalDate.now(), null);
        
        when(adminService.getTransactionById(1L)).thenReturn(tx);
        
        mockMvc.perform(get("/api/admin/transactions/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Transaction1"));
        
        verify(adminService).getTransactionById(1L);
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateTransaction_Success() throws Exception {
        setAdminAuthentication();
        TransactionRequest request = new TransactionRequest();
        request.setSourceId(1L);
        request.setAmount(new BigDecimal("150.00"));
        request.setTitle("UpdatedTransaction");
        request.setDescription("Updated description");
        request.setDate(LocalDate.now());
        request.setType(cz.cvut.fit.expensetracker.entity.Transaction.TransactionType.EXPENSE);
        request.setTagIds(Arrays.asList(1L));
        
        TransactionResponse response = new TransactionResponse(1L, 1L, Arrays.asList(1L), 1L, new BigDecimal("150.00"), 
                "UpdatedTransaction", "Updated description", LocalDate.now(), 
                cz.cvut.fit.expensetracker.entity.Transaction.TransactionType.EXPENSE);
        
        when(adminService.updateTransaction(eq(1L), any(TransactionRequest.class))).thenReturn(response);
        
        mockMvc.perform(put("/api/admin/transactions/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("UpdatedTransaction"));
        
        verify(adminService).updateTransaction(eq(1L), any(TransactionRequest.class));
    }
    
    @Test
    void testDeleteTransaction_Success() throws Exception {
        setAdminAuthentication();
        doNothing().when(adminService).deleteTransaction(1L);
        
        mockMvc.perform(delete("/api/admin/transactions/1"))
                .andExpect(status().isNoContent());
        
        verify(adminService).deleteTransaction(1L);
    }
}
