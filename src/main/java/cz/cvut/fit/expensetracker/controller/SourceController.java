package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.SourceRequest;
import cz.cvut.fit.expensetracker.dto.SourceResponse;
import cz.cvut.fit.expensetracker.service.SourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sources")
@RequiredArgsConstructor
@Tag(name = "Source Management", description = "Manage money sources (bank cards, cash, etc.)")
public class SourceController {
    private final SourceService sourceService;

    @Operation(summary = "Get all money sources", description = "Retrieve all money sources for the authenticated user")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Sources retrieved successfully")
    })
    @GetMapping
    public ResponseEntity<List<SourceResponse>> getSources(@CurrentUser @NonNull Long userId) {
        List<SourceResponse> sources = sourceService.getAllSources(userId);
        return ResponseEntity.ok(sources);
    }

    @Operation(summary = "Get source by ID", description = "Retrieve a specific money source by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Source found"),
        @ApiResponse(responseCode = "404", description = "Source not found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<SourceResponse> getSource(@CurrentUser @NonNull Long userId, @PathVariable @NonNull Long id) {
        SourceResponse source = sourceService.getSourceById(userId, id);
        return ResponseEntity.ok(source);
    }

    @Operation(summary = "Create a new money source", description = "Create a new money source (e.g., bank card, cash wallet) with name, icon, and color")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Source successfully created"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<SourceResponse> createSource(
            @CurrentUser @NonNull Long userId,
            @Valid @RequestBody @NonNull SourceRequest request) {
        SourceResponse source = sourceService.createSource(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(source);
    }

    @Operation(summary = "Update a money source", description = "Update an existing money source's details")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Source successfully updated"),
        @ApiResponse(responseCode = "404", description = "Source not found")
    })
    @PutMapping("/{id}")
    public ResponseEntity<SourceResponse> updateSource(
            @CurrentUser @NonNull Long userId,
            @PathVariable @NonNull Long id,
            @Valid @RequestBody @NonNull SourceRequest request) {
        SourceResponse source = sourceService.updateSource(userId, id, request);
        return ResponseEntity.ok(source);
    }

    @Operation(summary = "Delete a money source", description = "Permanently delete a money source")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Source successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Source not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSource(@CurrentUser @NonNull Long userId, @PathVariable @NonNull Long id) {
        sourceService.deleteSource(userId, id);
        return ResponseEntity.noContent().build();
    }
}
