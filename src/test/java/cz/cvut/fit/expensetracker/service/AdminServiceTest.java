package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.*;
import cz.cvut.fit.expensetracker.entity.*;
import cz.cvut.fit.expensetracker.entity.UserRole;
import cz.cvut.fit.expensetracker.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class AdminServiceTest {
    @Mock
    private UserRepository userRepository;
    
    @Mock
    private TagRepository tagRepository;
    
    @Mock
    private SourceRepository sourceRepository;
    
    @Mock
    private TransactionRepository transactionRepository;
    
    @Mock
    private TransactionTagRepository transactionTagRepository;
    
    @Mock
    private UserFavoriteTagRepository userFavoriteTagRepository;
    
    @Mock
    private PasswordEncoder passwordEncoder;
    
    @InjectMocks
    private AdminService adminService;
    
    private User testUser;
    private Tag testTag;
    private Source testSource;
    private Transaction testTransaction;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setRole(UserRole.USER);
        
        testTag = new Tag();
        testTag.setId(1L);
        testTag.setUser(testUser);
        testTag.setName("Test Tag");
        testTag.setType(Tag.TagType.EXPENSE);
        testTag.setColor("#ff0000");
        testTag.setIcon("🏷️");
        
        testSource = new Source();
        testSource.setId(1L);
        testSource.setUser(testUser);
        testSource.setName("Test Source");
        testSource.setIcon("💳");
        testSource.setColor("#0000ff");
        
        testTransaction = new Transaction();
        testTransaction.setId(1L);
        testTransaction.setUser(testUser);
        testTransaction.setSource(testSource);
        testTransaction.setAmount(new BigDecimal("100.00"));
        testTransaction.setTitle("Test Transaction");
        testTransaction.setDescription("Test Description");
        testTransaction.setDate(LocalDate.now());
        testTransaction.setType(Transaction.TransactionType.EXPENSE);
        testTransaction.setTransactionTags(new ArrayList<>());
    }
    
    @Test
    void testGetAllUsers() {
        List<User> users = List.of(testUser);
        when(userRepository.findAll()).thenReturn(users);
        
        List<UserResponse> result = adminService.getAllUsers();
        
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("testuser", result.get(0).getUsername());
    }
    
    @Test
    void testGetUserById() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        
        UserResponse result = adminService.getUserById(1L);
        
        assertNotNull(result);
        assertEquals("testuser", result.getUsername());
        assertEquals(UserRole.USER.getValue(), result.getRole());
    }
    
    @Test
    void testUpdateUser() {
        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("updateduser");
        request.setEmail("updated@example.com");
        
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(userRepository.existsByUsername("updateduser")).thenReturn(false);
        when(userRepository.existsByEmail("updated@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenReturn(Objects.requireNonNull(testUser));
        
        UserResponse result = adminService.updateUser(1L, request);
        
        assertNotNull(result);
        verify(userRepository).save(any(User.class));
    }
    
    @Test
    void testUpdateUserRole() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(userRepository.save(any(User.class))).thenReturn(Objects.requireNonNull(testUser));
        
        UserResponse result = adminService.updateUserRole(1L, UserRole.ADMINISTRATOR.getValue());
        
        assertNotNull(result);
        verify(userRepository).save(any(User.class));
    }
    
    @Test
    void testDeleteUser() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        doNothing().when(userRepository).delete(any(User.class));
        
        adminService.deleteUser(1L);
        
        verify(userRepository).delete(any(User.class));
    }
    
    @Test
    void testGetAllTags() {
        List<Tag> tags = List.of(testTag);
        when(tagRepository.findAll()).thenReturn(tags);
        
        List<TagResponse> result = adminService.getAllTags();
        
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Test Tag", result.get(0).getName());
    }
    
    @Test
    void testUpdateTag() {
        TagRequest request = new TagRequest();
        request.setName("Updated Tag");
        request.setType(Tag.TagType.INCOME);
        request.setColor("#00ff00");
        request.setIcon("💰");
        
        when(tagRepository.findById(1L)).thenReturn(Optional.of(testTag));
        when(tagRepository.save(any(Tag.class))).thenReturn(Objects.requireNonNull(testTag));
        
        TagResponse result = adminService.updateTag(1L, request);
        
        assertNotNull(result);
        verify(tagRepository).save(any(Tag.class));
    }
    
    @Test
    void testGetAllSources() {
        List<Source> sources = List.of(testSource);
        when(sourceRepository.findAll()).thenReturn(sources);
        
        List<SourceResponse> result = adminService.getAllSources();
        
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Test Source", result.get(0).getName());
    }
    
    @Test
    void testUpdateSource() {
        SourceRequest request = new SourceRequest();
        request.setName("Updated Source");
        request.setIcon("🏦");
        request.setColor("#ffff00");
        
        when(sourceRepository.findById(1L)).thenReturn(Optional.of(testSource));
        when(sourceRepository.save(any(Source.class))).thenReturn(Objects.requireNonNull(testSource));
        
        SourceResponse result = adminService.updateSource(1L, request);
        
        assertNotNull(result);
        verify(sourceRepository).save(any(Source.class));
    }
    
    @Test
    void testGetAllTransactions() {
        List<Transaction> transactions = List.of(testTransaction);
        when(transactionRepository.findAll()).thenReturn(transactions);
        
        List<TransactionResponse> result = adminService.getAllTransactions();
        
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Test Transaction", result.get(0).getTitle());
    }
    
    @Test
    void testUpdateTransaction() {
        TransactionRequest request = new TransactionRequest();
        request.setSourceId(1L);
        request.setTagIds(List.of(1L));
        request.setAmount(new BigDecimal("200.00"));
        request.setTitle("Updated Transaction");
        request.setDescription("Updated Description");
        request.setDate(LocalDate.now());
        request.setType(Transaction.TransactionType.INCOME);
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(testTransaction));
        when(sourceRepository.findById(1L)).thenReturn(Optional.of(testSource));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(testTag));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(Objects.requireNonNull(testTransaction));
        
        TransactionResponse result = adminService.updateTransaction(1L, request);
        
        assertNotNull(result);
        verify(transactionRepository).save(any(Transaction.class));
    }
}

