package com.leonel.ecommerce.repository;

import com.leonel.ecommerce.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository
        extends JpaRepository<CartItem, Long> {

    Optional<CartItem> findByCartIdAndProductId(
            Long cartId,
            Long productId
    );

    List<CartItem> findByCartId(
            Long cartId
    );

    List<CartItem> findByCart_User_Id(
            Long userId
    );
}