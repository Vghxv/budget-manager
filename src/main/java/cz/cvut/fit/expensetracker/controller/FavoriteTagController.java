package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.service.FavoriteTagService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/favorites")
@RequiredArgsConstructor
@Tag(name = "Favorite Tags", description = "Manage user's favorite tags (M:N association)")
public class FavoriteTagController {
    private final FavoriteTagService favoriteTagService;

    @Operation(summary = "Get favorite tags", description = "Retrieve all favorite tags for a user")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Favorite tags retrieved successfully"),
        @ApiResponse(responseCode = "404", description = "User not found")
    })
    @GetMapping
    public ResponseEntity<List<TagResponse>> getFavoriteTags(@PathVariable @NonNull Long userId) {
        try {
            List<TagResponse> tags = favoriteTagService.getFavoriteTags(userId);
            return ResponseEntity.ok(tags);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Add tag to favorites", description = "Add a tag to user's favorites (M:N association)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Tag added to favorites successfully"),
        @ApiResponse(responseCode = "404", description = "User or tag not found")
    })
    @PostMapping("/{tagId}")
    public ResponseEntity<TagResponse> addFavoriteTag(
            @PathVariable @NonNull Long userId,
            @PathVariable @NonNull Long tagId) {
        try {
            TagResponse tag = favoriteTagService.addFavoriteTag(userId, tagId);
            return ResponseEntity.status(HttpStatus.CREATED).body(tag);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @Operation(summary = "Remove tag from favorites", description = "Remove a tag from user's favorites")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Tag removed from favorites successfully"),
        @ApiResponse(responseCode = "404", description = "User or tag not found")
    })
    @DeleteMapping("/{tagId}")
    public ResponseEntity<Void> removeFavoriteTag(
            @PathVariable @NonNull Long userId,
            @PathVariable @NonNull Long tagId) {
        try {
            favoriteTagService.removeFavoriteTag(userId, tagId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
}
