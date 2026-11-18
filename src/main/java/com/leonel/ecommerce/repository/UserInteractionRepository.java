package com.leonel.ecommerce.repository;

import com.leonel.ecommerce.model.UserInteraction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserInteractionRepository
        extends JpaRepository<UserInteraction, Long> {

    List<UserInteraction> findByUserId(Long userId);
}