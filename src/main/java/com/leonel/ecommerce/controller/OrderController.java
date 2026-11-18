package com.leonel.ecommerce.controller;

import com.leonel.ecommerce.model.Order;
import com.leonel.ecommerce.service.OrderService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;


    public OrderController(
            OrderService orderService
    ) {

        this.orderService = orderService;
    }


    @PostMapping("/place")
    public Order placeOrder(
            @RequestParam Long userId
    ) {

        return orderService
                .placeOrder(userId);
    }


    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUser(
            @PathVariable Long userId
    ) {

        return orderService
                .getOrdersByUser(userId);
    }
}