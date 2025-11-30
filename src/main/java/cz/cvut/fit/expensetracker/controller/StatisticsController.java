package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.SpendingTrend;
import cz.cvut.fit.expensetracker.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
public class StatisticsController {
    private final ReportService reportService;

    @GetMapping("/spending-trends")
    public ResponseEntity<List<SpendingTrend>> getSpendingTrends(
            @CurrentUser Long userId,
            @RequestParam(defaultValue = "6") int months) {
        List<SpendingTrend> trends = reportService.getSpendingTrends(userId, months);
        return ResponseEntity.ok(trends);
    }
}

