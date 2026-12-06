package com.leonel.ecommerce.controller;

import com.leonel.ecommerce.model.User;
import com.leonel.ecommerce.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(
            UserService userService
    ) {
        this.userService = userService;
    }


    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody Map<String, String> request
    ) {

        try {

            String name =
                    request.get("name");

            String email =
                    request.get("email");

            String password =
                    request.get("password");


            if (
                    name == null ||
                            name.isBlank() ||
                            email == null ||
                            email.isBlank() ||
                            password == null ||
                            password.length() < 6
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Name, email and a password of at least 6 characters are required"
                                )
                        );
            }


            User user =
                    userService.register(
                            name,
                            email,
                            password
                    );


            return ResponseEntity.ok(
                    createUserResponse(user)
            );


        } catch (RuntimeException error) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    error.getMessage()
                            )
                    );
        }
    }


    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> request
    ) {

        try {

            String email =
                    request.get("email");

            String password =
                    request.get("password");


            if (
                    email == null ||
                            password == null
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Email and password are required"
                                )
                        );
            }


            User user =
                    userService.login(
                            email,
                            password
                    );


            return ResponseEntity.ok(
                    createUserResponse(user)
            );


        } catch (RuntimeException error) {

            return ResponseEntity
                    .status(401)
                    .body(
                            Map.of(
                                    "message",
                                    error.getMessage()
                            )
                    );
        }
    }


    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(
            @PathVariable Long id
    ) {

        return userService
                .getUserById(id)
                .<ResponseEntity<?>>map(
                        user ->
                                ResponseEntity.ok(
                                        createUserResponse(
                                                user
                                        )
                                )
                )
                .orElseGet(
                        () ->
                                ResponseEntity
                                        .notFound()
                                        .build()
                );
    }


    private Map<String, Object>
    createUserResponse(
            User user
    ) {

        Map<String, Object> response =
                new HashMap<>();

        response.put(
                "id",
                user.getId()
        );

        response.put(
                "name",
                user.getName()
        );

        response.put(
                "email",
                user.getEmail()
        );

        return response;
    }
}