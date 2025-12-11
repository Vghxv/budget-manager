package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.MonthlySpendingReport;
import cz.cvut.fit.expensetracker.dto.SpendingBySource;
import cz.cvut.fit.expensetracker.dto.SpendingTrend;
import cz.cvut.fit.expensetracker.entity.Source;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.entity.Transaction;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {
    @Mock
    private TransactionRepository transactionRepository;
    
    @InjectMocks
    private ReportService reportService;
    
    private User testUser;
    private Source testSource;
    private Tag testTag;
    
    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        
        testSource = new Source();
        testSource.setId(1L);
        testSource.setName("Bank Card");
        testSource.setUser(testUser);
        
        testTag = new Tag();
        testTag.setId(1L);
        testTag.setName("Groceries");
        testTag.setUser(testUser);
    }
    
    @Test
    void testGetMonthlySpending() {
        String month = "2025-11";
        LocalDate startDate = LocalDate.of(2025, 11, 1);
        LocalDate endDate = LocalDate.of(2025, 11, 30);
        
        List<Object[]> results = new ArrayList<>();
        results.add(new Object[]{"Groceries", "Bank Card", new BigDecimal("100.00"), 2L});
        results.add(new Object[]{"Dining", "Bank Card", new BigDecimal("50.00"), 1L});
        
        when(transactionRepository.findMonthlySpendingByTagAndSource(eq(1L), eq(startDate), eq(endDate)))
                .thenReturn(results);
        
        List<MonthlySpendingReport> reports = reportService.getMonthlySpending(1L, month);
        
        assertNotNull(reports);
        assertEquals(2, reports.size());
        assertNotNull(reports.get(0));
        assertNotNull(reports.get(0).getTagNames());
        assertFalse(reports.get(0).getTagNames().isEmpty());
        assertEquals("Groceries", reports.get(0).getTagNames().get(0));
        assertNotNull(reports.get(0).getSourceName());
        assertEquals("Bank Card", reports.get(0).getSourceName());
        assertNotNull(reports.get(0).getTotalAmount());
        assertEquals(new BigDecimal("100.00"), reports.get(0).getTotalAmount());
        assertEquals(2L, reports.get(0).getTransactionCount());
    }
    
    @Test
    void testGetSpendingBySource() {
        String month = "2025-11";
        LocalDate startDate = LocalDate.of(2025, 11, 1);
        LocalDate endDate = LocalDate.of(2025, 11, 30);
        
        Transaction transaction1 = new Transaction();
        transaction1.setId(1L);
        transaction1.setUser(testUser);
        transaction1.setSource(testSource);
        transaction1.setAmount(new BigDecimal("100.00"));
        transaction1.setType(Transaction.TransactionType.EXPENSE);
        
        Transaction transaction2 = new Transaction();
        transaction2.setId(2L);
        transaction2.setUser(testUser);
        transaction2.setSource(testSource);
        transaction2.setAmount(new BigDecimal("50.00"));
        transaction2.setType(Transaction.TransactionType.EXPENSE);
        
        List<Transaction> transactions = List.of(transaction1, transaction2);
        
        when(transactionRepository.findByUserIdAndDateBetween(eq(1L), eq(startDate), eq(endDate)))
                .thenReturn(transactions);
        
        List<SpendingBySource> spending = reportService.getSpendingBySource(1L, month);
        
        assertNotNull(spending);
        assertEquals(1, spending.size());
        assertNotNull(spending.get(0));
        assertNotNull(spending.get(0).getSourceId());
        assertEquals(1L, spending.get(0).getSourceId());
        assertNotNull(spending.get(0).getSourceName());
        assertEquals("Bank Card", spending.get(0).getSourceName());
        assertNotNull(spending.get(0).getTotalAmount());
        assertEquals(new BigDecimal("150.00"), spending.get(0).getTotalAmount());
        assertEquals(2L, spending.get(0).getTransactionCount());
    }
    
    @Test
    void testGetSpendingBySource_ExcludesIncome() {
        String month = "2025-11";
        LocalDate startDate = LocalDate.of(2025, 11, 1);
        LocalDate endDate = LocalDate.of(2025, 11, 30);
        
        Transaction expense = new Transaction();
        expense.setId(1L);
        expense.setUser(testUser);
        expense.setSource(testSource);
        expense.setAmount(new BigDecimal("100.00"));
        expense.setType(Transaction.TransactionType.EXPENSE);
        
        Transaction income = new Transaction();
        income.setId(2L);
        income.setUser(testUser);
        income.setSource(testSource);
        income.setAmount(new BigDecimal("500.00"));
        income.setType(Transaction.TransactionType.INCOME);
        
        List<Transaction> transactions = List.of(expense, income);
        
        when(transactionRepository.findByUserIdAndDateBetween(eq(1L), eq(startDate), eq(endDate)))
                .thenReturn(transactions);
        
        List<SpendingBySource> spending = reportService.getSpendingBySource(1L, month);
        
        assertNotNull(spending);
        assertEquals(1, spending.size());
        assertNotNull(spending.get(0));
        assertNotNull(spending.get(0).getTotalAmount());
        assertEquals(new BigDecimal("100.00"), spending.get(0).getTotalAmount());
    }
    
    @Test
    void testGetSpendingTrends() {
        int months = 3;
        LocalDate now = LocalDate.now();
        
        // Mock transactions for each month
        for (int i = 0; i < months; i++) {
            LocalDate monthStart = now.minusMonths(months - 1 - i).withDayOfMonth(1);
            LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
            
            Transaction transaction = new Transaction();
            transaction.setId((long) (i + 1));
            transaction.setUser(testUser);
            transaction.setSource(testSource);
            transaction.setAmount(new BigDecimal("100.00").multiply(new BigDecimal(i + 1)));
            transaction.setType(Transaction.TransactionType.EXPENSE);
            
            when(transactionRepository.findByUserIdAndDateBetween(eq(1L), eq(monthStart), eq(monthEnd)))
                    .thenReturn(List.of(transaction));
        }
        
        List<SpendingTrend> trends = reportService.getSpendingTrends(1L, months);
        
        assertNotNull(trends);
        assertEquals(months, trends.size());
        assertNotNull(trends.get(0));
        assertNotNull(trends.get(0).getTotalAmount());
        assertTrue(trends.get(0).getTotalAmount().compareTo(BigDecimal.ZERO) > 0);
    }
    
    @Test
    void testGetSpendingTrends_ExcludesIncome() {
        int months = 1;
        LocalDate now = LocalDate.now();
        LocalDate monthStart = now.withDayOfMonth(1);
        LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
        
        Transaction expense = new Transaction();
        expense.setId(1L);
        expense.setUser(testUser);
        expense.setSource(testSource);
        expense.setAmount(new BigDecimal("100.00"));
        expense.setType(Transaction.TransactionType.EXPENSE);
        
        Transaction income = new Transaction();
        income.setId(2L);
        income.setUser(testUser);
        income.setSource(testSource);
        income.setAmount(new BigDecimal("500.00"));
        income.setType(Transaction.TransactionType.INCOME);
        
        when(transactionRepository.findByUserIdAndDateBetween(eq(1L), eq(monthStart), eq(monthEnd)))
                .thenReturn(List.of(expense, income));
        
        List<SpendingTrend> trends = reportService.getSpendingTrends(1L, months);
        
        assertNotNull(trends);
        assertEquals(1, trends.size());
        assertNotNull(trends.get(0));
        assertNotNull(trends.get(0).getTotalAmount());
        assertEquals(new BigDecimal("100.00"), trends.get(0).getTotalAmount());
    }
}
