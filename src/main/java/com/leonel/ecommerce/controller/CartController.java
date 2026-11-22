package com.leonel.ecommerce.controller;

import com.leonel.ecommerce.model.CartItem;
import com.leonel.ecommerce.service.CartService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(
            CartService cartService
    ) {
        this.cartService = cartService;
    }

    @PostMapping("/add")
    public CartItem addProduct(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam Integer quantity
    ) {
        return cartService.addProductToCart(
                userId,
                productId,
                quantity
        );
    }

    @GetMapping("/{userId}")
    public List<CartItem> getCart(
            @PathVariable Long userId
    ) {
        return cartService.getCartItems(userId);
    }

    @PutMapping("/update")
    public CartItem updateQuantity(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam Integer quantity
    ) {
        return cartService.updateQuantity(
                userId,
                productId,
                quantity
        );
    }

    @DeleteMapping("/remove")
    public void removeProduct(
            @RequestParam Long userId,
            @RequestParam Long productId
    ) {
        cartService.removeProduct(
                userId,
                productId
        );
    }
}