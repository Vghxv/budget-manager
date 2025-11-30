package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.SourceRequest;
import cz.cvut.fit.expensetracker.dto.SourceResponse;
import cz.cvut.fit.expensetracker.service.SourceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sources")
@RequiredArgsConstructor
public class SourceController {
    private final SourceService sourceService;

    @GetMapping
    public ResponseEntity<List<SourceResponse>> getSources(@CurrentUser Long userId) {
        List<SourceResponse> sources = sourceService.getAllSources(userId);
        return ResponseEntity.ok(sources);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SourceResponse> getSource(@CurrentUser Long userId, @PathVariable Long id) {
        SourceResponse source = sourceService.getSourceById(userId, id);
        return ResponseEntity.ok(source);
    }

    @PostMapping
    public ResponseEntity<SourceResponse> createSource(
            @CurrentUser Long userId,
            @Valid @RequestBody SourceRequest request) {
        SourceResponse source = sourceService.createSource(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(source);
    }

    @PutMapping("/{id}")
    public ResponseEntity<SourceResponse> updateSource(
            @CurrentUser Long userId,
            @PathVariable Long id,
            @Valid @RequestBody SourceRequest request) {
        SourceResponse source = sourceService.updateSource(userId, id, request);
        return ResponseEntity.ok(source);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSource(@CurrentUser Long userId, @PathVariable Long id) {
        sourceService.deleteSource(userId, id);
        return ResponseEntity.noContent().build();
    }
}

