package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.TransactionResponse;
import cz.cvut.fit.expensetracker.dto.TransactionUpdateRequest;
import cz.cvut.fit.expensetracker.entity.*;
import cz.cvut.fit.expensetracker.entity.UserRole;
import cz.cvut.fit.expensetracker.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class TransactionServiceTest {
    @Mock
    private TransactionRepository transactionRepository;
    
    @Mock
    private UserRepository userRepository;
    
    @Mock
    private SourceRepository sourceRepository;
    
    @Mock
    private TagRepository tagRepository;
    
    @Mock
    private TransactionTagRepository transactionTagRepository;
    
    @InjectMocks
    private TransactionService transactionService;
    
    private User testUser;
    private User otherUser;
    private Source testSource;
    private Source otherSource;
    private Tag expenseTag1;
    private Tag expenseTag2;
    private Tag incomeTag1;
    private Tag incomeTag2;
    private Transaction expenseTransaction;
    private Transaction incomeTransaction;
    private TransactionTag existingTransactionTag;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("test@example.com");
        testUser.setRole(UserRole.USER);
        
        otherUser = new User();
        otherUser.setId(2L);
        otherUser.setUsername("otheruser");
        
        testSource = new Source();
        testSource.setId(1L);
        testSource.setUser(testUser);
        testSource.setName("Test Source");
        testSource.setIcon("💳");
        testSource.setColor("#0000ff");
        
        otherSource = new Source();
        otherSource.setId(2L);
        otherSource.setUser(testUser);
        otherSource.setName("Other Source");
        otherSource.setIcon("💰");
        otherSource.setColor("#00ff00");
        
        expenseTag1 = new Tag();
        expenseTag1.setId(1L);
        expenseTag1.setUser(testUser);
        expenseTag1.setName("Groceries");
        expenseTag1.setType(Tag.TagType.EXPENSE);
        expenseTag1.setColor("#ff0000");
        expenseTag1.setIcon("🛒");
        
        expenseTag2 = new Tag();
        expenseTag2.setId(2L);
        expenseTag2.setUser(testUser);
        expenseTag2.setName("Transport");
        expenseTag2.setType(Tag.TagType.EXPENSE);
        expenseTag2.setColor("#00ff00");
        expenseTag2.setIcon("🚗");
        
        incomeTag1 = new Tag();
        incomeTag1.setId(3L);
        incomeTag1.setUser(testUser);
        incomeTag1.setName("Salary");
        incomeTag1.setType(Tag.TagType.INCOME);
        incomeTag1.setColor("#0000ff");
        incomeTag1.setIcon("💼");
        
        incomeTag2 = new Tag();
        incomeTag2.setId(4L);
        incomeTag2.setUser(testUser);
        incomeTag2.setName("Freelance");
        incomeTag2.setType(Tag.TagType.INCOME);
        incomeTag2.setColor("#ff00ff");
        incomeTag2.setIcon("💻");
        
        expenseTransaction = new Transaction();
        expenseTransaction.setId(1L);
        expenseTransaction.setUser(testUser);
        expenseTransaction.setSource(testSource);
        expenseTransaction.setAmount(new BigDecimal("100.00"));
        expenseTransaction.setTitle("Test Expense");
        expenseTransaction.setDescription("Test Description");
        expenseTransaction.setDate(LocalDate.now());
        expenseTransaction.setType(Transaction.TransactionType.EXPENSE);
        expenseTransaction.setTransactionTags(new ArrayList<>());
        
        incomeTransaction = new Transaction();
        incomeTransaction.setId(2L);
        incomeTransaction.setUser(testUser);
        incomeTransaction.setSource(testSource);
        incomeTransaction.setAmount(new BigDecimal("500.00"));
        incomeTransaction.setTitle("Test Income");
        incomeTransaction.setDescription("Test Description");
        incomeTransaction.setDate(LocalDate.now());
        incomeTransaction.setType(Transaction.TransactionType.INCOME);
        incomeTransaction.setTransactionTags(new ArrayList<>());
        
        existingTransactionTag = new TransactionTag();
        existingTransactionTag.setId(1L);
        existingTransactionTag.setTransaction(expenseTransaction);
        existingTransactionTag.setTag(expenseTag1);
    }
    
    @Test
    void testUpdateTransactionPartial_UpdateAmount() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setAmount(new BigDecimal("200.00"));
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(new ArrayList<>());
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionRepository).save(any(Transaction.class));
        assertEquals(new BigDecimal("200.00"), expenseTransaction.getAmount());
    }
    
    @Test
    void testUpdateTransactionPartial_UpdateTitle() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTitle("Updated Title");
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(new ArrayList<>());
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionRepository).save(any(Transaction.class));
        assertEquals("Updated Title", expenseTransaction.getTitle());
    }
    
    @Test
    void testUpdateTransactionPartial_UpdateTitle_EmptyString() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTitle("   ");
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 1L, request));
    }
    
    @Test
    void testUpdateTransactionPartial_UpdateDescription() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setDescription("Updated Description");
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(new ArrayList<>());
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionRepository).save(any(Transaction.class));
        assertEquals("Updated Description", expenseTransaction.getDescription());
    }
    
    @Test
    void testUpdateTransactionPartial_UpdateDate() {
        LocalDate newDate = LocalDate.of(2024, 12, 25);
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setDate(newDate);
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(new ArrayList<>());
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionRepository).save(any(Transaction.class));
        assertEquals(newDate, expenseTransaction.getDate());
    }
    
    @Test
    void testUpdateTransactionPartial_UpdateSource() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setSourceId(2L);
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(sourceRepository.findById(2L)).thenReturn(Optional.of(otherSource));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(new ArrayList<>());
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionRepository).save(any(Transaction.class));
        assertEquals(otherSource, expenseTransaction.getSource());
    }
    
    @Test
    void testUpdateTransactionPartial_UpdateSource_NotFound() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setSourceId(999L);
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(sourceRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 1L, request));
    }
    
    @Test
    void testUpdateTransactionPartial_UpdateSource_WrongUser() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setSourceId(2L);
        
        otherSource.setUser(otherUser);
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(sourceRepository.findById(2L)).thenReturn(Optional.of(otherSource));
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 1L, request));
    }
    
    @Test
    void testUpdateTransactionPartial_AddTags() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(Arrays.asList(1L, 2L));
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(expenseTag1));
        when(tagRepository.findById(2L)).thenReturn(Optional.of(expenseTag2));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(Arrays.asList(1L, 2L));
        
        doNothing().when(transactionTagRepository).deleteByTransactionId(1L);
        when(transactionTagRepository.save(any(TransactionTag.class))).thenAnswer(invocation -> {
            TransactionTag tt = invocation.getArgument(0);
            tt.setId(1L);
            return tt;
        });
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionTagRepository).deleteByTransactionId(1L);
        verify(transactionTagRepository, times(2)).save(any(TransactionTag.class));
        assertEquals(Arrays.asList(1L, 2L), result.getTagIds());
    }
    
    @Test
    void testUpdateTransactionPartial_ReplaceTags() {
        // Transaction already has tag 1, we're replacing with tags 1 and 2
        expenseTransaction.getTransactionTags().add(existingTransactionTag);
        
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(Arrays.asList(1L, 2L));
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(expenseTag1));
        when(tagRepository.findById(2L)).thenReturn(Optional.of(expenseTag2));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(Arrays.asList(1L, 2L));
        
        doNothing().when(transactionTagRepository).deleteByTransactionId(1L);
        when(transactionTagRepository.save(any(TransactionTag.class))).thenAnswer(invocation -> {
            TransactionTag tt = invocation.getArgument(0);
            tt.setId(1L);
            return tt;
        });
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionTagRepository).deleteByTransactionId(1L);
        verify(transactionTagRepository, times(2)).save(any(TransactionTag.class));
    }
    
    @Test
    void testUpdateTransactionPartial_RemoveAllTags() {
        expenseTransaction.getTransactionTags().add(existingTransactionTag);
        
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(new ArrayList<>());
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(new ArrayList<>());
        
        doNothing().when(transactionTagRepository).deleteByTransactionId(1L);
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionTagRepository).deleteByTransactionId(1L);
        verify(transactionTagRepository, never()).save(any(TransactionTag.class));
        assertTrue(result.getTagIds().isEmpty());
    }
    
    @Test
    void testUpdateTransactionPartial_DuplicateTags() {
        // Test that duplicate tagIds in request are handled correctly
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(Arrays.asList(1L, 1L, 2L, 2L, 1L)); // Duplicates
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(expenseTag1));
        when(tagRepository.findById(2L)).thenReturn(Optional.of(expenseTag2));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(Arrays.asList(1L, 2L));
        
        doNothing().when(transactionTagRepository).deleteByTransactionId(1L);
        when(transactionTagRepository.save(any(TransactionTag.class))).thenAnswer(invocation -> {
            TransactionTag tt = invocation.getArgument(0);
            tt.setId(1L);
            return tt;
        });
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        // Should only save 2 tags (1 and 2), not 5
        verify(transactionTagRepository, times(2)).save(any(TransactionTag.class));
        assertEquals(Arrays.asList(1L, 2L), result.getTagIds());
    }
    
    @Test
    void testUpdateTransactionPartial_TagTypeMismatch_ExpenseTagOnIncome() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(Arrays.asList(1L)); // Expense tag on income transaction
        
        when(transactionRepository.findById(2L)).thenReturn(Optional.of(incomeTransaction));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(expenseTag1));
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 2L, request),
                "Cannot assign a tag of type EXPENSE to a transaction of type INCOME");
    }
    
    @Test
    void testUpdateTransactionPartial_TagTypeMismatch_IncomeTagOnExpense() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(Arrays.asList(3L)); // Income tag on expense transaction
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(tagRepository.findById(3L)).thenReturn(Optional.of(incomeTag1));
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 1L, request),
                "Cannot assign a tag of type INCOME to a transaction of type EXPENSE");
    }
    
    @Test
    void testUpdateTransactionPartial_TagNotFound() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(Arrays.asList(999L));
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(tagRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 1L, request),
                "Tag not found: 999");
    }
    
    @Test
    void testUpdateTransactionPartial_TagWrongUser() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(Arrays.asList(1L));
        
        expenseTag1.setUser(otherUser);
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(expenseTag1));
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 1L, request),
                "Tag not found: 1");
    }
    
    @Test
    void testUpdateTransactionPartial_TagNullId() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTagIds(Arrays.asList(null, 1L));
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 1L, request),
                "Tag ID cannot be null");
    }
    
    @Test
    void testUpdateTransactionPartial_TransactionNotFound() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setAmount(new BigDecimal("200.00"));
        
        when(transactionRepository.findById(999L)).thenReturn(Optional.empty());
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 999L, request),
                "Transaction not found");
    }
    
    @Test
    void testUpdateTransactionPartial_TransactionWrongUser() {
        expenseTransaction.setUser(otherUser);
        
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setAmount(new BigDecimal("200.00"));
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        
        assertThrows(IllegalArgumentException.class, 
                () -> transactionService.updateTransactionPartial(1L, 1L, request),
                "Transaction not found");
    }
    
    @Test
    void testUpdateTransactionPartial_MultipleFields() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setAmount(new BigDecimal("300.00"));
        request.setTitle("Updated Title");
        request.setDescription("Updated Description");
        request.setDate(LocalDate.of(2024, 12, 25));
        request.setTagIds(Arrays.asList(1L, 2L));
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(tagRepository.findById(1L)).thenReturn(Optional.of(expenseTag1));
        when(tagRepository.findById(2L)).thenReturn(Optional.of(expenseTag2));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(Arrays.asList(1L, 2L));
        
        doNothing().when(transactionTagRepository).deleteByTransactionId(1L);
        when(transactionTagRepository.save(any(TransactionTag.class))).thenAnswer(invocation -> {
            TransactionTag tt = invocation.getArgument(0);
            tt.setId(1L);
            return tt;
        });
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        assertEquals(new BigDecimal("300.00"), expenseTransaction.getAmount());
        assertEquals("Updated Title", expenseTransaction.getTitle());
        assertEquals("Updated Description", expenseTransaction.getDescription());
        assertEquals(LocalDate.of(2024, 12, 25), expenseTransaction.getDate());
        assertEquals(Arrays.asList(1L, 2L), result.getTagIds());
    }
    
    @Test
    void testUpdateTransactionPartial_NoChanges() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        // All fields are null, so nothing should be updated
        
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(expenseTransaction));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(expenseTransaction);
        when(transactionTagRepository.findTagIdsByTransactionId(1L)).thenReturn(new ArrayList<>());
        
        TransactionResponse result = transactionService.updateTransactionPartial(1L, 1L, request);
        
        assertNotNull(result);
        verify(transactionRepository).save(any(Transaction.class));
        verify(transactionTagRepository, never()).deleteByTransactionId(any());
    }
}

