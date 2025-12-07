package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.*;
import cz.cvut.fit.expensetracker.entity.UserRole;
import cz.cvut.fit.expensetracker.security.UserPrincipal;
import cz.cvut.fit.expensetracker.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Management", description = "Administrative operations for managing all database entities")
public class AdminController {
    private final AdminService adminService;

    private void checkAdminAccess() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal)) {
            throw new AccessDeniedException("Authentication required");
        }
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        if (userPrincipal.getRole() == null || userPrincipal.getRole() != UserRole.ADMINISTRATOR.getValue()) {
            throw new AccessDeniedException("Admin access required");
        }
    }

    // User management endpoints
    @Operation(summary = "Get all users", description = "Retrieve all users (admin only)")
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.getAllUsers());
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @Operation(summary = "Get user by ID", description = "Retrieve user by ID (admin only)")
    @GetMapping("/users/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable @NonNull Long id) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.getUserById(id));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Update user", description = "Update user information (admin only)")
    @PutMapping("/users/{id}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable @NonNull Long id,
            @Valid @RequestBody @NonNull UpdateUserRequest request) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.updateUser(id, request));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @Operation(summary = "Update user role", description = "Update user role (admin only)")
    @PutMapping("/users/{id}/role")
    public ResponseEntity<UserResponse> updateUserRole(
            @PathVariable @NonNull Long id,
            @RequestBody @NonNull Integer role) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.updateUserRole(id, role));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @Operation(summary = "Delete user", description = "Delete user account (admin only)")
    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable @NonNull Long id) {
        try {
            checkAdminAccess();
            adminService.deleteUser(id);
            return ResponseEntity.noContent().build();
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    // Tag management endpoints
    @Operation(summary = "Get all tags", description = "Retrieve all tags (admin only)")
    @GetMapping("/tags")
    public ResponseEntity<List<TagResponse>> getAllTags() {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.getAllTags());
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @Operation(summary = "Get tag by ID", description = "Retrieve tag by ID (admin only)")
    @GetMapping("/tags/{id}")
    public ResponseEntity<TagResponse> getTagById(@PathVariable @NonNull Long id) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.getTagById(id));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Update tag", description = "Update tag information (admin only)")
    @PutMapping("/tags/{id}")
    public ResponseEntity<TagResponse> updateTag(
            @PathVariable @NonNull Long id,
            @Valid @RequestBody @NonNull TagRequest request) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.updateTag(id, request));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @Operation(summary = "Delete tag", description = "Delete tag (admin only)")
    @DeleteMapping("/tags/{id}")
    public ResponseEntity<Void> deleteTag(@PathVariable @NonNull Long id) {
        try {
            checkAdminAccess();
            adminService.deleteTag(id);
            return ResponseEntity.noContent().build();
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    // Source management endpoints
    @Operation(summary = "Get all sources", description = "Retrieve all sources (admin only)")
    @GetMapping("/sources")
    public ResponseEntity<List<SourceResponse>> getAllSources() {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.getAllSources());
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @Operation(summary = "Get source by ID", description = "Retrieve source by ID (admin only)")
    @GetMapping("/sources/{id}")
    public ResponseEntity<SourceResponse> getSourceById(@PathVariable @NonNull Long id) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.getSourceById(id));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Update source", description = "Update source information (admin only)")
    @PutMapping("/sources/{id}")
    public ResponseEntity<SourceResponse> updateSource(
            @PathVariable @NonNull Long id,
            @Valid @RequestBody @NonNull SourceRequest request) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.updateSource(id, request));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @Operation(summary = "Delete source", description = "Delete source (admin only)")
    @DeleteMapping("/sources/{id}")
    public ResponseEntity<Void> deleteSource(@PathVariable @NonNull Long id) {
        try {
            checkAdminAccess();
            adminService.deleteSource(id);
            return ResponseEntity.noContent().build();
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    // Transaction management endpoints
    @Operation(summary = "Get all transactions", description = "Retrieve all transactions (admin only)")
    @GetMapping("/transactions")
    public ResponseEntity<List<TransactionResponse>> getAllTransactions() {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.getAllTransactions());
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }

    @Operation(summary = "Get transaction by ID", description = "Retrieve transaction by ID (admin only)")
    @GetMapping("/transactions/{id}")
    public ResponseEntity<TransactionResponse> getTransactionById(@PathVariable @NonNull Long id) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.getTransactionById(id));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Update transaction", description = "Update transaction information (admin only)")
    @PutMapping("/transactions/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(
            @PathVariable @NonNull Long id,
            @Valid @RequestBody @NonNull TransactionRequest request) {
        try {
            checkAdminAccess();
            return ResponseEntity.ok(adminService.updateTransaction(id, request));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @Operation(summary = "Delete transaction", description = "Delete transaction (admin only)")
    @DeleteMapping("/transactions/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable @NonNull Long id) {
        try {
            checkAdminAccess();
            adminService.deleteTransaction(id);
            return ResponseEntity.noContent().build();
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
}

