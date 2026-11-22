package com.leonel.ecommerce.service;

import com.leonel.ecommerce.model.Cart;
import com.leonel.ecommerce.model.CartItem;
import com.leonel.ecommerce.model.Product;
import com.leonel.ecommerce.model.User;

import com.leonel.ecommerce.repository.CartItemRepository;
import com.leonel.ecommerce.repository.CartRepository;
import com.leonel.ecommerce.repository.ProductRepository;
import com.leonel.ecommerce.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            UserRepository userRepository,
            ProductRepository productRepository
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    public CartItem addProductToCart(
            Long userId,
            Long productId,
            Integer quantity
    ) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found: " + userId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found: " + productId));

        Cart cart = cartRepository.findAll()
                .stream()
                .filter(existingCart ->
                        existingCart.getUser() != null
                                && existingCart.getUser()
                                .getId()
                                .equals(userId)
                )
                .findFirst()
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    return cartRepository.save(newCart);
                });

        CartItem cartItem = cartItemRepository
                .findByCartIdAndProductId(
                        cart.getId(),
                        productId
                )
                .orElse(null);

        if (cartItem != null) {
            cartItem.setQuantity(
                    cartItem.getQuantity() + quantity
            );
        } else {
            cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setProduct(product);
            cartItem.setQuantity(quantity);
        }

        return cartItemRepository.save(cartItem);
    }

    public List<CartItem> getCartItems(Long userId) {
        return cartItemRepository
                .findByCart_User_Id(userId);
    }

    public List<CartItem> getCartByUserId(Long userId) {
        return getCartItems(userId);
    }

    public List<CartItem> getCart(Long userId) {
        return getCartItems(userId);
    }

    public CartItem updateQuantity(
            Long userId,
            Long productId,
            Integer quantity
    ) {

        CartItem cartItem =
                cartItemRepository
                        .findByCart_User_Id(userId)
                        .stream()
                        .filter(item ->
                                item.getProduct()
                                        .getId()
                                        .equals(productId)
                        )
                        .findFirst()
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Cart item not found"
                                ));

        if (quantity <= 0) {
            cartItemRepository.delete(cartItem);
            return null;
        }

        cartItem.setQuantity(quantity);

        return cartItemRepository.save(cartItem);
    }

    public void removeProduct(
            Long userId,
            Long productId
    ) {

        CartItem cartItem =
                cartItemRepository
                        .findByCart_User_Id(userId)
                        .stream()
                        .filter(item ->
                                item.getProduct()
                                        .getId()
                                        .equals(productId)
                        )
                        .findFirst()
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Cart item not found"
                                ));

        cartItemRepository.delete(cartItem);
    }

    public void clearCart(Long userId) {

        List<CartItem> cartItems =
                cartItemRepository
                        .findByCart_User_Id(userId);

        cartItemRepository.deleteAll(cartItems);
    }
}