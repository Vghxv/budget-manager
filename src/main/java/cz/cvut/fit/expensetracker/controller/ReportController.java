package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.MonthlySpendingReport;
import cz.cvut.fit.expensetracker.dto.SpendingBySource;
import cz.cvut.fit.expensetracker.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {
    private final ReportService reportService;

    @GetMapping("/monthly-spending")
    public ResponseEntity<List<MonthlySpendingReport>> getMonthlySpending(
            @CurrentUser Long userId,
            @RequestParam String month) {
        List<MonthlySpendingReport> report = reportService.getMonthlySpending(userId, month);
        return ResponseEntity.ok(report);
    }

    @GetMapping("/spending-by-source")
    public ResponseEntity<List<SpendingBySource>> getSpendingBySource(
            @CurrentUser Long userId,
            @RequestParam String month) {
        List<SpendingBySource> report = reportService.getSpendingBySource(userId, month);
        return ResponseEntity.ok(report);
    }
}

