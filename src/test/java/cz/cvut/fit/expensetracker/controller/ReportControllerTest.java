package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.MonthlySpendingReport;
import cz.cvut.fit.expensetracker.dto.SpendingBySource;
import cz.cvut.fit.expensetracker.service.ReportService;
import cz.cvut.fit.expensetracker.service.JwtService;
import cz.cvut.fit.expensetracker.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ReportController.class)
@AutoConfigureMockMvc(addFilters = false)
class ReportControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private ReportService reportService;
    
    @MockBean
    private UserArgumentResolver userArgumentResolver;
    
    @MockBean
    private JwtService jwtService;
    
    @BeforeEach
    void setUp() {
        // Set up authentication with UserPrincipal for @CurrentUser annotation
        UserPrincipal userPrincipal = new UserPrincipal(1L, "testuser");
        UsernamePasswordAuthenticationToken authentication = 
            new UsernamePasswordAuthenticationToken(userPrincipal, null, null);
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
    
    @Test
    void testGetMonthlySpending_Success() throws Exception {
        MonthlySpendingReport report1 = new MonthlySpendingReport(Arrays.asList("Groceries"), "Debit Card", 
                new BigDecimal("450.00"), 15L);
        MonthlySpendingReport report2 = new MonthlySpendingReport(Arrays.asList("Transport"), "Cash", 
                new BigDecimal("120.00"), 8L);
        List<MonthlySpendingReport> reports = Arrays.asList(report1, report2);
        
        when(reportService.getMonthlySpending(1L, "2024-01")).thenReturn(reports);
        
        mockMvc.perform(get("/api/reports/monthly-spending")
                .param("month", "2024-01"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].tagNames[0]").value("Groceries"))
                .andExpect(jsonPath("$[0].sourceName").value("Debit Card"));
        
        verify(reportService).getMonthlySpending(1L, "2024-01");
    }
    
    @Test
    void testGetSpendingBySource_Success() throws Exception {
        SpendingBySource spending1 = new SpendingBySource(1L, "Debit Card", new BigDecimal("850.00"), 25L);
        SpendingBySource spending2 = new SpendingBySource(2L, "Cash", new BigDecimal("200.00"), 10L);
        List<SpendingBySource> spendings = Arrays.asList(spending1, spending2);
        
        when(reportService.getSpendingBySource(1L, "2024-01")).thenReturn(spendings);
        
        mockMvc.perform(get("/api/reports/spending-by-source")
                .param("month", "2024-01"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].sourceName").value("Debit Card"))
                .andExpect(jsonPath("$[0].totalAmount").value(850.00));
        
        verify(reportService).getSpendingBySource(1L, "2024-01");
    }
}
