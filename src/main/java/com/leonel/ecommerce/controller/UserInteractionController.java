package com.leonel.ecommerce.controller;

import com.leonel.ecommerce.model.UserInteraction;
import com.leonel.ecommerce.service.UserInteractionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interactions")
public class UserInteractionController {

    private final UserInteractionService interactionService;

    public UserInteractionController(
            UserInteractionService interactionService) {

        this.interactionService = interactionService;
    }

    @PostMapping
    public UserInteraction recordInteraction(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam String type) {

        return interactionService.recordInteraction(
                userId,
                productId,
                type
        );
    }

    @GetMapping("/user/{userId}")
    public List<UserInteraction> getUserInteractions(
            @PathVariable Long userId) {

        return interactionService.getUserInteractions(userId);
    }
}