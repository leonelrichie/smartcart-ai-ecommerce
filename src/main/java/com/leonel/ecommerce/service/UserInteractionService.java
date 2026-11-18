package com.leonel.ecommerce.service;

import com.leonel.ecommerce.model.Product;
import com.leonel.ecommerce.model.User;
import com.leonel.ecommerce.model.UserInteraction;
import com.leonel.ecommerce.repository.ProductRepository;
import com.leonel.ecommerce.repository.UserInteractionRepository;
import com.leonel.ecommerce.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserInteractionService {

    private final UserInteractionRepository interactionRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public UserInteractionService(
            UserInteractionRepository interactionRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {

        this.interactionRepository = interactionRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    public UserInteraction recordInteraction(
            Long userId,
            Long productId,
            String interactionType) {

        User user = userRepository.findById(userId).orElse(null);
        Product product = productRepository.findById(productId).orElse(null);

        if (user == null || product == null) {
            return null;
        }

        UserInteraction interaction = new UserInteraction();

        interaction.setUser(user);
        interaction.setProduct(product);
        interaction.setInteractionType(interactionType);
        interaction.setCreatedAt(LocalDateTime.now());

        return interactionRepository.save(interaction);
    }

    public List<UserInteraction> getUserInteractions(Long userId) {
        return interactionRepository.findByUserId(userId);
    }
}