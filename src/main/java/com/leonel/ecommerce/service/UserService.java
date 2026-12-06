package com.leonel.ecommerce.service;

import com.leonel.ecommerce.model.User;
import com.leonel.ecommerce.repository.UserRepository;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public UserService(
            UserRepository userRepository
    ) {
        this.userRepository = userRepository;
    }


    public User register(
            String name,
            String email,
            String password
    ) {

        String normalizedEmail =
                email.trim().toLowerCase();

        if (
                userRepository.existsByEmail(
                        normalizedEmail
                )
        ) {
            throw new RuntimeException(
                    "Email is already registered"
            );
        }

        User user = new User();

        user.setName(
                name.trim()
        );

        user.setEmail(
                normalizedEmail
        );

        user.setPassword(
                passwordEncoder.encode(
                        password
                )
        );

        return userRepository.save(user);
    }


    public User login(
            String email,
            String password
    ) {

        String normalizedEmail =
                email.trim().toLowerCase();

        User user =
                userRepository
                        .findByEmail(
                                normalizedEmail
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "Invalid email or password"
                                        )
                        );


        if (
                user.getPassword() == null ||
                        !passwordEncoder.matches(
                                password,
                                user.getPassword()
                        )
        ) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        return user;
    }


    public Optional<User> getUserById(
            Long id
    ) {
        return userRepository.findById(id);
    }
}