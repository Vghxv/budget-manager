package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TagRequest;
import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.service.TagService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/tags")
@RequiredArgsConstructor
@io.swagger.v3.oas.annotations.tags.Tag(name = "Tag Management", description = "Create and manage expense/income category tags")
public class TagController {
    private final TagService tagService;

    @Operation(summary = "Get all tags", description = "Retrieve all tags for a user, optionally filtered by type (EXPENSE or INCOME)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Tags retrieved successfully"),
        @ApiResponse(responseCode = "404", description = "User not found")
    })
    @GetMapping
    public ResponseEntity<List<TagResponse>> getTags(
            @PathVariable @NonNull Long userId,
            @RequestParam(required = false) Tag.TagType type) {
        try {
            List<TagResponse> tags;
            if (type != null) {
                tags = tagService.getTagsByType(userId, type);
            } else {
                tags = tagService.getAllTags(userId);
            }
            return ResponseEntity.ok(tags);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Get tag by ID", description = "Retrieve a specific tag by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Tag found"),
        @ApiResponse(responseCode = "404", description = "Tag not found or doesn't belong to user")
    })
    @GetMapping("/{id}")
    public ResponseEntity<TagResponse> getTag(@PathVariable @NonNull Long userId, @PathVariable @NonNull Long id) {
        try {
            TagResponse tag = tagService.getTagById(userId, id);
            return ResponseEntity.ok(tag);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Create a new tag", description = "Create a new expense or income category tag with name, type, color, and icon")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Tag successfully created"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    @PostMapping
    public ResponseEntity<TagResponse> createTag(
            @PathVariable @NonNull Long userId,
            @Valid @RequestBody @NonNull TagRequest request) {
        try {
            TagResponse tag = tagService.createTag(userId, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(tag);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @Operation(summary = "Update a tag", description = "Update an existing tag's properties")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Tag successfully updated"),
        @ApiResponse(responseCode = "404", description = "Tag not found")
    })
    @PutMapping("/{id}")
    public ResponseEntity<TagResponse> updateTag(
            @PathVariable @NonNull Long userId,
            @PathVariable @NonNull Long id,
            @Valid @RequestBody @NonNull TagRequest request) {
        try {
            TagResponse tag = tagService.updateTag(userId, id, request);
            return ResponseEntity.ok(tag);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Delete a tag", description = "Permanently delete a tag and remove it from all transactions")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Tag successfully deleted"),
        @ApiResponse(responseCode = "404", description = "Tag not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTag(@PathVariable @NonNull Long userId, @PathVariable @NonNull Long id) {
        try {
            tagService.deleteTag(userId, id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
}
