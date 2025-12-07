package cz.cvut.fit.expensetracker.controller;

import cz.cvut.fit.expensetracker.dto.TagTemplateResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.service.TagTemplateService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tag-templates")
@RequiredArgsConstructor
public class TagTemplateController {
    private final TagTemplateService tagTemplateService;

    @GetMapping
    public ResponseEntity<List<TagTemplateResponse>> getTagTemplates(
            @RequestParam(required = false) Tag.TagType type) {
        List<TagTemplateResponse> templates;
        if (type != null) {
            templates = tagTemplateService.getTemplatesByType(type);
        } else {
            templates = tagTemplateService.getAllTemplates();
        }
        return ResponseEntity.ok(templates);
    }
}

