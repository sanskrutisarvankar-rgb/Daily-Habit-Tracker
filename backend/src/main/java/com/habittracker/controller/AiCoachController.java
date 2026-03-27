package com.habittracker.controller;

import com.habittracker.service.AiSuggestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiCoachController {

    private final AiSuggestionService aiSuggestionService;

    @GetMapping("/suggestions/{userId}")
    public ResponseEntity<?> getSuggestions(@PathVariable Long userId) {
        String suggestion = aiSuggestionService.getPersonalizedSuggestions(userId);
        return ResponseEntity.ok(Collections.singletonMap("suggestion", suggestion));
    }
}
