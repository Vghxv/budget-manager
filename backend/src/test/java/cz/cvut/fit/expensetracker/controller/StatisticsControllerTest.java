package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.SpendingTrend;
import cz.cvut.fit.expensetracker.service.ReportService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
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

@WebMvcTest(StatisticsController.class)
class StatisticsControllerTest {
    @Autowired
    private MockMvc mockMvc;
    
    @MockBean
    private ReportService reportService;
    
    @MockBean
    private UserArgumentResolver userArgumentResolver;
    
    @Test
    void testGetSpendingTrends_Success() throws Exception {
        SpendingTrend trend1 = new SpendingTrend("2024-01", new BigDecimal("850.00"), Arrays.asList());
        SpendingTrend trend2 = new SpendingTrend("2024-02", new BigDecimal("920.00"), Arrays.asList());
        SpendingTrend trend3 = new SpendingTrend("2024-01", new BigDecimal("200.00"), Arrays.asList());
        List<SpendingTrend> trends = Arrays.asList(trend1, trend2, trend3);
        
        when(reportService.getSpendingTrends(1L, 6)).thenReturn(trends);
        
        mockMvc.perform(get("/api/statistics/spending-trends")
                .param("months", "6")
                .requestAttr("userId", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].month").value("2024-01"));
        
        verify(reportService).getSpendingTrends(1L, 6);
    }
    
    @Test
    void testGetSpendingTrends_DefaultMonths() throws Exception {
        List<SpendingTrend> trends = Arrays.asList();
        
        when(reportService.getSpendingTrends(1L, 6)).thenReturn(trends);
        
        mockMvc.perform(get("/api/statistics/spending-trends")
                .requestAttr("userId", 1L))
                .andExpect(status().isOk());
        
        verify(reportService).getSpendingTrends(1L, 6);
    }
}
