package com.leonel.ecommerce.service;

import com.leonel.ecommerce.model.CartItem;
import com.leonel.ecommerce.model.Order;
import com.leonel.ecommerce.model.OrderItem;
import com.leonel.ecommerce.model.User;

import com.leonel.ecommerce.repository.CartItemRepository;
import com.leonel.ecommerce.repository.OrderRepository;
import com.leonel.ecommerce.repository.UserRepository;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    private final CartItemRepository cartItemRepository;

    private final UserRepository userRepository;


    public OrderService(
            OrderRepository orderRepository,
            CartItemRepository cartItemRepository,
            UserRepository userRepository
    ) {

        this.orderRepository = orderRepository;

        this.cartItemRepository = cartItemRepository;

        this.userRepository = userRepository;
    }


    @Transactional
    public Order placeOrder(Long userId) {

        // Find user
        User user = userRepository
                .findById(userId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "User not found: " + userId
                        )
                );


        // Get user's cart products
        List<CartItem> cartItems =
                cartItemRepository.findByCart_User_Id(userId);


        if (cartItems.isEmpty()) {

            throw new RuntimeException(
                    "Cart is empty"
            );
        }


        // Create order
        Order order = new Order();

        order.setUser(user);

        order.setStatus("PLACED");


        List<OrderItem> orderItems =
                new ArrayList<>();

        double totalAmount = 0.0;


        // Convert every CartItem into OrderItem
        for (CartItem cartItem : cartItems) {

            OrderItem orderItem =
                    new OrderItem();


            orderItem.setOrder(order);

            orderItem.setProduct(
                    cartItem.getProduct()
            );

            orderItem.setQuantity(
                    cartItem.getQuantity()
            );

            orderItem.setPrice(
                    cartItem.getProduct().getPrice()
            );


            orderItems.add(orderItem);


            totalAmount +=
                    cartItem.getProduct().getPrice()
                            * cartItem.getQuantity();
        }


        order.setTotalAmount(totalAmount);

        order.setItems(orderItems);


        // Cascade saves OrderItems too
        Order savedOrder =
                orderRepository.save(order);


        // Clear cart after successful checkout
        cartItemRepository.deleteAll(cartItems);


        return savedOrder;
    }


    public List<Order> getOrdersByUser(
            Long userId
    ) {

        return orderRepository
                .findByUserId(userId);
    }
}