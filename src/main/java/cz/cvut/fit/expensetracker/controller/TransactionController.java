package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TransactionRequest;
import cz.cvut.fit.expensetracker.dto.TransactionResponse;
import cz.cvut.fit.expensetracker.dto.TransactionUpdateRequest;
import cz.cvut.fit.expensetracker.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@Tag(name = "Transaction Management", description = "Create and manage financial transactions with multi-tag support")
public class TransactionController {
    private final TransactionService transactionService;

    @Operation(summary = "Get all transactions", description = "Retrieve all transactions for the authenticated user with optional filters (date range, tags)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Transactions retrieved successfully")
    })
    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getTransactions(
            @CurrentUser @NonNull Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) @Nullable LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) @Nullable LocalDate endDate,
            @RequestParam(required = false) @Nullable List<Long> tagIds) {
        List<TransactionResponse> transactions = transactionService.getAllTransactions(
                userId, startDate, endDate, tagIds);
        return ResponseEntity.ok(transactions);
    }

    @Operation(summary = "Get transaction by ID", description = "Retrieve a specific transaction by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Transaction found"),
        @ApiResponse(responseCode = "404", description = "Transaction not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransaction(
            @CurrentUser @NonNull Long userId,
            @PathVariable @NonNull Long id) {
        TransactionResponse transaction = transactionService.getTransactionById(userId, id);
        return ResponseEntity.ok(transaction);
    }

    @Operation(summary = "Create a new transaction", description = "Create a new expense or income transaction with amount, source, and multiple tags")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Transaction successfully created"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(
            @CurrentUser @NonNull Long userId,
            @Valid @RequestBody @NonNull TransactionRequest request) {
        TransactionResponse transaction = transactionService.createTransaction(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(transaction);
    }

    @Operation(summary = "Update a transaction", description = "Partially update an existing transaction's details. Only provided fields will be updated. Type cannot be changed.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Transaction successfully updated"),
        @ApiResponse(responseCode = "404", description = "Transaction not found"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(
            @CurrentUser @NonNull Long userId,
            @PathVariable @NonNull Long id,
            @Valid @RequestBody @NonNull TransactionUpdateRequest request) {
        TransactionResponse transaction = transactionService.updateTransactionPartial(userId, id, request);
        return ResponseEntity.ok(transaction);
    }

    @Operation(summary = "Delete a transaction", description = "Permanently delete a transaction")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Transaction successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Transaction not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(@CurrentUser @NonNull Long userId, @PathVariable @NonNull Long id) {
        transactionService.deleteTransaction(userId, id);
        return ResponseEntity.noContent().build();
    }
}

