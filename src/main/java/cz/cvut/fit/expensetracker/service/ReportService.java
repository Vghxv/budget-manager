package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.MonthlySpendingReport;
import cz.cvut.fit.expensetracker.dto.SpendingBySource;
import cz.cvut.fit.expensetracker.dto.SpendingTrend;
import cz.cvut.fit.expensetracker.entity.Transaction;
import cz.cvut.fit.expensetracker.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {
    private final TransactionRepository transactionRepository;

    @Transactional(readOnly = true)
    public List<MonthlySpendingReport> getMonthlySpending(Long userId, String month) {
        LocalDate[] dateRange = parseMonth(month);
        LocalDate startDate = dateRange[0];
        LocalDate endDate = dateRange[1];

        List<Object[]> results = transactionRepository.findMonthlySpendingByTagAndSource(
                userId, startDate, endDate);

        Map<String, MonthlySpendingReport> reportMap = new HashMap<>();

        for (Object[] row : results) {
            String tagName = (String) row[0];
            String sourceName = (String) row[1];
            BigDecimal totalAmount = (BigDecimal) row[2];
            Long transactionCount = ((Number) row[3]).longValue();

            String key = tagName + "_" + sourceName;
            if (reportMap.containsKey(key)) {
                MonthlySpendingReport existing = reportMap.get(key);
                existing.setTotalAmount(existing.getTotalAmount().add(totalAmount));
                existing.setTransactionCount(existing.getTransactionCount() + transactionCount);
            } else {
                reportMap.put(key, new MonthlySpendingReport(
                        Arrays.asList(tagName),
                        sourceName,
                        totalAmount,
                        transactionCount
                ));
            }
        }

        return reportMap.values().stream()
                .sorted((a, b) -> b.getTotalAmount().compareTo(a.getTotalAmount()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SpendingBySource> getSpendingBySource(Long userId, String month) {
        LocalDate[] dateRange = parseMonth(month);
        LocalDate startDate = dateRange[0];
        LocalDate endDate = dateRange[1];

        List<Transaction> transactions = transactionRepository.findByUserIdAndDateBetween(
                userId, startDate, endDate);

        Map<Long, SpendingBySource> spendingMap = new HashMap<>();

        for (Transaction transaction : transactions) {
            if (transaction.getType() != Transaction.TransactionType.EXPENSE) {
                continue;
            }

            Long sourceId = transaction.getSource().getId();
            String sourceName = transaction.getSource().getName();

            if (spendingMap.containsKey(sourceId)) {
                SpendingBySource existing = spendingMap.get(sourceId);
                existing.setTotalAmount(existing.getTotalAmount().add(transaction.getAmount()));
                existing.setTransactionCount(existing.getTransactionCount() + 1);
            } else {
                spendingMap.put(sourceId, new SpendingBySource(
                        sourceId,
                        sourceName,
                        transaction.getAmount(),
                        1L
                ));
            }
        }

        return spendingMap.values().stream()
                .sorted((a, b) -> b.getTotalAmount().compareTo(a.getTotalAmount()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SpendingTrend> getSpendingTrends(Long userId, int months) {
        List<SpendingTrend> trends = new ArrayList<>();
        LocalDate now = LocalDate.now();

        for (int i = months - 1; i >= 0; i--) {
            LocalDate monthStart = now.minusMonths(i).withDayOfMonth(1);
            LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
            String monthStr = monthStart.format(DateTimeFormatter.ofPattern("yyyy-MM"));

            List<Transaction> monthTransactions = transactionRepository.findByUserIdAndDateBetween(
                    userId, monthStart, monthEnd);

            Map<Long, SpendingTrend.SourceBreakdown> sourceBreakdown = new HashMap<>();
            BigDecimal totalAmount = BigDecimal.ZERO;

            for (Transaction transaction : monthTransactions) {
                if (transaction.getType() != Transaction.TransactionType.EXPENSE) {
                    continue;
                }

                Long sourceId = transaction.getSource().getId();
                String sourceName = transaction.getSource().getName();

                if (sourceBreakdown.containsKey(sourceId)) {
                    SpendingTrend.SourceBreakdown existing = sourceBreakdown.get(sourceId);
                    existing.setAmount(existing.getAmount().add(transaction.getAmount()));
                } else {
                    sourceBreakdown.put(sourceId, new SpendingTrend.SourceBreakdown(
                            sourceId,
                            sourceName,
                            transaction.getAmount()
                    ));
                }

                totalAmount = totalAmount.add(transaction.getAmount());
            }

            trends.add(new SpendingTrend(
                    monthStr,
                    totalAmount,
                    new ArrayList<>(sourceBreakdown.values())
            ));
        }

        return trends;
    }

    private LocalDate[] parseMonth(String month) {
        String[] parts = month.split("-");
        int year = Integer.parseInt(parts[0]);
        int monthNum = Integer.parseInt(parts[1]);
        LocalDate startDate = LocalDate.of(year, monthNum, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        return new LocalDate[]{startDate, endDate};
    }
}

