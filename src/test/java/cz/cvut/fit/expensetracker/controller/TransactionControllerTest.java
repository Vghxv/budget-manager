package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TransactionRequest;
import cz.cvut.fit.expensetracker.dto.TransactionResponse;
import cz.cvut.fit.expensetracker.dto.TransactionUpdateRequest;
import cz.cvut.fit.expensetracker.entity.Transaction;
import cz.cvut.fit.expensetracker.service.TransactionService;
import cz.cvut.fit.expensetracker.service.JwtService;
import cz.cvut.fit.expensetracker.security.UserPrincipal;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@WebMvcTest(TransactionController.class)
@AutoConfigureMockMvc(addFilters = false)
class TransactionControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private TransactionService transactionService;
    
    @MockBean
    private UserArgumentResolver userArgumentResolver;
    
    @MockBean
    private JwtService jwtService;
    
    @Autowired
    private ObjectMapper objectMapper;
    
    @BeforeEach
    void setUp() {
        // Set up authentication with UserPrincipal for @CurrentUser annotation
        UserPrincipal userPrincipal = new UserPrincipal(1L, "testuser", 2);
        UsernamePasswordAuthenticationToken authentication = 
            new UsernamePasswordAuthenticationToken(userPrincipal, null, null);
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
    
    @Test
    void testGetAllTransactions_Success() throws Exception {
        TransactionResponse t1 = new TransactionResponse(1L, 1L, Arrays.asList(1L), 1L, 
                new BigDecimal("50.00"), "Groceries", "Weekly shopping", LocalDate.now(), Transaction.TransactionType.EXPENSE);
        TransactionResponse t2 = new TransactionResponse(2L, 1L, Arrays.asList(2L), 1L, 
                new BigDecimal("100.00"), "Salary", "Monthly salary", LocalDate.now(), Transaction.TransactionType.INCOME);
        List<TransactionResponse> transactions = Arrays.asList(t1, t2);
        
        when(transactionService.getAllTransactions(eq(1L), isNull(), isNull(), isNull()))
                .thenReturn(transactions);
        
        mockMvc.perform(get("/api/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].title").value("Groceries"));
    }
    
    @Test
    void testGetTransactionsWithDateFilter() throws Exception {
        TransactionResponse t1 = new TransactionResponse(1L, 1L, Arrays.asList(1L), 1L, 
                new BigDecimal("50.00"), "Groceries", "Weekly shopping", LocalDate.of(2024, 1, 15), Transaction.TransactionType.EXPENSE);
        
        when(transactionService.getAllTransactions(eq(1L), any(LocalDate.class), any(LocalDate.class), isNull()))
                .thenReturn(Arrays.asList(t1));
        
        mockMvc.perform(get("/api/transactions")
                .param("startDate", "2024-01-01")
                .param("endDate", "2024-01-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }
    
    @Test
    void testGetTransactionsWithTagFilter() throws Exception {
        TransactionResponse t1 = new TransactionResponse(1L, 1L, Arrays.asList(1L), 1L, 
                new BigDecimal("50.00"), "Groceries", "Weekly shopping", LocalDate.now(), Transaction.TransactionType.EXPENSE);
        
        when(transactionService.getAllTransactions(eq(1L), isNull(), isNull(), anyList()))
                .thenReturn(Arrays.asList(t1));
        
        mockMvc.perform(get("/api/transactions")
                .param("tagIds", "1,2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }
    
    @Test
    void testGetTransactionById_Success() throws Exception {
        TransactionResponse transaction = new TransactionResponse(1L, 1L, Arrays.asList(1L), 1L, 
                new BigDecimal("50.00"), "Groceries", "Weekly shopping", LocalDate.now(), Transaction.TransactionType.EXPENSE);
        
        when(transactionService.getTransactionById(1L, 1L)).thenReturn(transaction);
        
        mockMvc.perform(get("/api/transactions/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Groceries"));
    }
    
    @Test
    @SuppressWarnings("null")
    void testCreateTransaction_Success() throws Exception {
        TransactionRequest request = new TransactionRequest();
        request.setSourceId(1L);
        request.setTagIds(Arrays.asList(1L, 2L));
        request.setAmount(new BigDecimal("45.50"));
        request.setTitle("Shopping");
        request.setDescription("Supermarket");
        request.setDate(LocalDate.now());
        request.setType(Transaction.TransactionType.EXPENSE);
        
        TransactionResponse response = new TransactionResponse(1L, 1L, Arrays.asList(1L, 2L), 1L, 
                new BigDecimal("45.50"), "Shopping", "Supermarket", LocalDate.now(), Transaction.TransactionType.EXPENSE);
        
        when(transactionService.createTransaction(eq(1L), any(TransactionRequest.class)))
                .thenReturn(response);
        
        String responseJson = mockMvc.perform(post("/api/transactions")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Shopping"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        
        TransactionResponse actualResponse = objectMapper.readValue(responseJson, TransactionResponse.class);
        
        // Verify request data matches response data
        assertEquals(request.getTitle(), actualResponse.getTitle(), 
                "Title in request should match title in response");
        assertEquals(request.getDescription(), actualResponse.getDescription(), 
                "Description in request should match description in response");
        assertEquals(request.getAmount(), actualResponse.getAmount(), 
                "Amount in request should match amount in response");
        assertEquals(request.getType(), actualResponse.getType(), 
                "Type in request should match type in response");
        assertEquals(request.getSourceId(), actualResponse.getSourceId(), 
                "SourceId in request should match sourceId in response");
        assertEquals(request.getTagIds(), actualResponse.getTagIds(), 
                "TagIds in request should match tagIds in response");
    }
    
    @Test
    @SuppressWarnings("null")
    void testUpdateTransaction_Success() throws Exception {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setSourceId(1L);
        request.setTagIds(Arrays.asList(1L));
        request.setAmount(new BigDecimal("55.00"));
        request.setTitle("Updated");
        request.setDescription("Updated description");
        request.setDate(LocalDate.now());
        
        TransactionResponse response = new TransactionResponse(1L, 1L, Arrays.asList(1L), 1L, 
                new BigDecimal("55.00"), "Updated", "Updated description", LocalDate.now(), Transaction.TransactionType.EXPENSE);
        
        when(transactionService.updateTransactionPartial(eq(1L), eq(1L), any(TransactionUpdateRequest.class)))
                .thenReturn(response);
        
        String responseJson = mockMvc.perform(put("/api/transactions/1")
                .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                .content(Objects.requireNonNull(objectMapper.writeValueAsString(request))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        
        TransactionResponse actualResponse = objectMapper.readValue(responseJson, TransactionResponse.class);
        
        // Verify request data matches response data
        if (request.getTitle() != null) {
            assertEquals(request.getTitle(), actualResponse.getTitle(), 
                    "Title in request should match title in response");
        }
        if (request.getDescription() != null) {
            assertEquals(request.getDescription(), actualResponse.getDescription(), 
                    "Description in request should match description in response");
        }
        if (request.getAmount() != null) {
            assertEquals(request.getAmount(), actualResponse.getAmount(), 
                    "Amount in request should match amount in response");
        }
        if (request.getSourceId() != null) {
            assertEquals(request.getSourceId(), actualResponse.getSourceId(), 
                    "SourceId in request should match sourceId in response");
        }
        if (request.getTagIds() != null) {
            assertEquals(request.getTagIds(), actualResponse.getTagIds(), 
                    "TagIds in request should match tagIds in response");
        }
    }
    
    @Test
    void testDeleteTransaction_Success() throws Exception {
        doNothing().when(transactionService).deleteTransaction(1L, 1L);
        
        mockMvc.perform(delete("/api/transactions/1"))
                .andExpect(status().isNoContent());
        
        verify(transactionService).deleteTransaction(1L, 1L);
    }
}
