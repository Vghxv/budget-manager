package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.service.FavoriteTagService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/favorites")
@RequiredArgsConstructor
public class FavoriteTagController {
    private final FavoriteTagService favoriteTagService;

    @GetMapping
    public ResponseEntity<List<TagResponse>> getFavoriteTags(@PathVariable Long userId) {
        try {
            List<TagResponse> tags = favoriteTagService.getFavoriteTags(userId);
            return ResponseEntity.ok(tags);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @PostMapping("/{tagId}")
    public ResponseEntity<TagResponse> addFavoriteTag(
            @PathVariable Long userId,
            @PathVariable Long tagId) {
        try {
            TagResponse tag = favoriteTagService.addFavoriteTag(userId, tagId);
            return ResponseEntity.status(HttpStatus.CREATED).body(tag);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @DeleteMapping("/{tagId}")
    public ResponseEntity<Void> removeFavoriteTag(
            @PathVariable Long userId,
            @PathVariable Long tagId) {
        try {
            favoriteTagService.removeFavoriteTag(userId, tagId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
}

