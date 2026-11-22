package com.leonel.ecommerce.config;

import com.leonel.ecommerce.model.Category;
import com.leonel.ecommerce.model.Product;
import com.leonel.ecommerce.repository.CategoryRepository;
import com.leonel.ecommerce.repository.ProductRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public DataInitializer(
            CategoryRepository categoryRepository,
            ProductRepository productRepository
    ) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {

        Category electronics =
                getOrCreateCategory("Electronics");

        Category home =
                getOrCreateCategory("Home & Kitchen");

        Category fitness =
                getOrCreateCategory("Fitness");

        Category office =
                getOrCreateCategory("Office");

        Category fashion =
                getOrCreateCategory("Fashion");


        // =================================================
        // EXISTING PRODUCTS
        // =================================================

        createOrUpdateProduct(
                "Gaming Laptop Pro",
                "High-performance gaming laptop for gaming, development, and everyday productivity.",
                1499.99,
                "/images/gaming-laptop.jpeg",
                electronics
        );

        createOrUpdateProduct(
                "Gaming Mouse",
                "Ergonomic gaming mouse with responsive controls and customizable performance.",
                49.99,
                "/images/gaming-mouse.jpeg",
                electronics
        );

        createOrUpdateProduct(
                "Gaming Headphones",
                "Comfortable gaming headset with immersive sound for gaming and entertainment.",
                99.99,
                "/images/gaming-headphones.jpeg",
                electronics
        );

        createOrUpdateProduct(
                "Wireless Earbuds",
                "Compact wireless earbuds for music, calls, workouts, and everyday use.",
                79.99,
                "/images/wireless-earbuds.jpeg",
                electronics
        );

        createOrUpdateProduct(
                "Mechanical Gaming Keyboard",
                "Responsive mechanical keyboard designed for gaming and productivity.",
                89.99,
                "/images/mechanical-keyboard.jpeg",
                electronics
        );


        // =================================================
        // NEW ELECTRONICS
        // =================================================

        createOrUpdateProduct(
                "27-inch Monitor",
                "27-inch display for work, gaming, entertainment, and multitasking.",
                249.99,
                "/images/electronics/monitor.jpeg",
                electronics
        );

        createOrUpdateProduct(
                "Smartwatch",
                "Smartwatch with activity tracking, notifications, and everyday fitness features.",
                199.99,
                "/images/electronics/smartwatch.jpeg",
                electronics
        );


        // =================================================
        // HOME & KITCHEN
        // =================================================

        createOrUpdateProduct(
                "Air Fryer",
                "Convenient air fryer for preparing crispy meals with less oil.",
                129.99,
                "/images/home/air-fryer.jpeg",
                home
        );

        createOrUpdateProduct(
                "Coffee Maker",
                "Easy-to-use coffee maker for fresh coffee at home or in the office.",
                79.99,
                "/images/home/coffee-maker.jpeg",
                home
        );

        createOrUpdateProduct(
                "Blender",
                "Powerful countertop blender for smoothies, shakes, and meal preparation.",
                69.99,
                "/images/home/blender.jpeg",
                home
        );

        createOrUpdateProduct(
                "Vacuum Cleaner",
                "Practical vacuum cleaner for everyday household cleaning.",
                159.99,
                "/images/home/vacuum-cleaner.jpeg",
                home
        );


        // =================================================
        // FITNESS
        // =================================================

        createOrUpdateProduct(
                "Yoga Mat",
                "Comfortable exercise mat suitable for yoga, stretching, and home workouts.",
                34.99,
                "/images/fitness/yoga-mat.jpeg",
                fitness
        );

        createOrUpdateProduct(
                "Adjustable Dumbbells",
                "Space-saving adjustable dumbbells for strength training at home.",
                219.99,
                "/images/fitness/dumbbells.jpeg",
                fitness
        );

        createOrUpdateProduct(
                "Fitness Tracker",
                "Lightweight fitness tracker for activity, steps, and workout monitoring.",
                89.99,
                "/images/fitness/fitness-tracker.jpeg",
                fitness
        );


        // =================================================
        // OFFICE
        // =================================================

        createOrUpdateProduct(
                "Ergonomic Office Chair",
                "Supportive office chair designed for long work and study sessions.",
                299.99,
                "/images/office/office-chair.jpeg",
                office
        );

        createOrUpdateProduct(
                "Desk Lamp",
                "Adjustable desk lamp for workspaces, studying, and reading.",
                39.99,
                "/images/office/desk-lamp.jpeg",
                office
        );

        createOrUpdateProduct(
                "Wireless Keyboard and Mouse",
                "Wireless keyboard and mouse combo designed for office and home use.",
                59.99,
                "/images/office/wireless-keyboard-mouse.jpeg",
                office
        );


        // =================================================
        // FASHION
        // =================================================

        createOrUpdateProduct(
                "Running Shoes",
                "Comfortable running shoes for exercise, walking, and everyday wear.",
                109.99,
                "/images/fashion/running-shoes.jpeg",
                fashion
        );

        createOrUpdateProduct(
                "Everyday Backpack",
                "Versatile backpack for commuting, travel, school, and everyday use.",
                69.99,
                "/images/fashion/backpack.jpeg",
                fashion
        );

        createOrUpdateProduct(
                "Sunglasses",
                "Classic sunglasses designed for casual everyday wear.",
                49.99,
                "/images/fashion/sunglasses.jpeg",
                fashion
        );

        System.out.println(
                "SmartCart categories and products initialized."
        );
    }


    private Category getOrCreateCategory(
            String name
    ) {

        return categoryRepository
                .findByNameIgnoreCase(name)
                .orElseGet(() -> {

                    Category category =
                            new Category();

                    category.setName(name);

                    return categoryRepository
                            .save(category);
                });
    }


    private void createOrUpdateProduct(
            String name,
            String description,
            Double price,
            String imageUrl,
            Category category
    ) {

        Product product =
                productRepository
                        .findByNameContainingIgnoreCase(name)
                        .stream()
                        .filter(existing ->
                                existing.getName()
                                        .equalsIgnoreCase(name)
                        )
                        .findFirst()
                        .orElse(new Product());

        product.setName(name);
        product.setDescription(description);
        product.setPrice(price);
        product.setImageUrl(imageUrl);
        product.setCategory(category);

        productRepository.save(product);
    }
}