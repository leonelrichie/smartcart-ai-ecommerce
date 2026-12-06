# SmartCart System Architecture

SmartCart is a full-stack AI-powered e-commerce application built using Spring Boot, MySQL, JavaScript, and Python FastAPI.

The system is divided into three main layers:

1. Frontend
2. Spring Boot backend
3. AI recommendation microservice

---

## High-Level Architecture

```text
                        User
                          |
                          v
               SmartCart Frontend
        HTML / CSS / JavaScript / Fetch API
                          |
        +-----------------+-----------------+
        |                                   |
        v                                   v
 Authentication                         Shopping Flow
 Register / Login                    Products / Cart /
 Logout                              Checkout / Orders
        |                                   |
        +-----------------+-----------------+
                          |
                          v
                Spring Boot REST API
                     Port 8080
                          |
        +-----------------+------------------+
        |                 |                  |
        v                 v                  v
      MySQL          Cart / Orders     Interaction Tracking
 Database                                VIEW / CART /
                                           PURCHASE
                                               |
                                               v
                                   FastAPI AI Service
                                        Port 8000
                                               |
                                               v
                                      TF-IDF Features
                                               |
                                               v
                                  Weighted User Profile
                                               |
                                               v
                                     Cosine Similarity
                                               |
                                               v
                                Personalized Recommendations
                                               |
                                               v
                                    SmartCart Frontend
```

---

## Frontend Layer

The frontend is implemented using:

- HTML
- CSS
- JavaScript
- Fetch API
- Local Storage
- Session Storage

Main pages include:

```text
index.html
product.html
cart.html
orders.html
login.html
register.html
checkout.html
order-success.html
```

Main JavaScript files include:

```text
app.js
product.js
cart.js
orders.js
auth.js
session.js
checkout.js
```

The frontend communicates with Spring Boot REST endpoints using the Fetch API.

---

## Authentication Flow

```text
User
 |
 v
Register / Login Page
 |
 v
POST /api/users/register
or
POST /api/users/login
 |
 v
Spring Boot UserController
 |
 v
UserService
 |
 v
BCrypt Password Hashing
 |
 v
MySQL users table
 |
 v
User response
 |
 v
Browser Local Storage
```

Passwords are hashed before storage.

Passwords are never returned in API responses.

The current project uses browser local storage to maintain the demo login state.

---

## Product Catalog Flow

```text
SmartCart Homepage
        |
        v
GET /api/products
        |
        v
ProductController
        |
        v
ProductService
        |
        v
ProductRepository
        |
        v
MySQL product table
        |
        v
Products rendered in browser
```

Products contain:

- Name
- Description
- Price
- Image path
- Category

---

## Category Flow

```text
Category
   |
   v
Products
```

Each product belongs to a category.

Current categories include:

```text
Electronics
Home & Kitchen
Fitness
Office
Fashion
```

The frontend supports category filtering and search.

---

## Product Interaction Flow

When a logged-in user opens a product:

```text
Product Page
    |
    v
VIEW Interaction
    |
    v
POST /api/interactions
    |
    v
UserInteractionController
    |
    v
UserInteractionService
    |
    v
MySQL
```

When a user adds a product to the cart:

```text
Add to Cart
    |
    v
CART Interaction
    |
    v
POST /api/interactions
```

After successful checkout:

```text
Place Order
    |
    v
PURCHASE Interaction
    |
    v
POST /api/interactions
```

---

## Shopping Cart Architecture

```text
User
 |
 v
Cart Page
 |
 v
GET /api/cart/{userId}
 |
 v
CartController
 |
 v
CartService
 |
 +----------------------+
 |                      |
 v                      v
CartRepository     CartItemRepository
 |                      |
 +-----------+----------+
             |
             v
            MySQL
```

Each user has a separate cart.

The cart supports:

- Add product
- Increase quantity
- Decrease quantity
- Remove product
- Calculate totals
- Clear after checkout

---

## Checkout Flow

```text
Cart
 |
 v
Proceed to Checkout
 |
 v
checkout.html
 |
 +---------------------------+
 |                           |
 v                           v
Shipping Information     Payment Method
                             |
                             v
                 Card / PayPal / COD Demo
                             |
                             v
                       Place Order
                             |
                             v
              POST /api/orders/place
                             |
                             v
                       OrderService
                             |
              +--------------+--------------+
              |                             |
              v                             v
            Order                       OrderItems
              |                             |
              +--------------+--------------+
                             |
                             v
                            MySQL
                             |
                             v
                       Cart Cleared
                             |
                             v
                PURCHASE Events Recorded
                             |
                             v
                  order-success.html
```

The payment page is a portfolio demonstration.

SmartCart does not persist:

- Card number
- CVV
- Expiry date

---

## Order Architecture

```text
User
 |
 v
Orders Page
 |
 v
GET /api/orders/user/{userId}
 |
 v
OrderController
 |
 v
OrderService
 |
 +-------------------------+
 |                         |
 v                         v
OrderRepository      OrderItemRepository
 |                         |
 +------------+------------+
              |
              v
             MySQL
```

Each user sees only their own orders.

---

## Database Architecture

Main entities:

```text
User
Product
Category
Cart
CartItem
Order
OrderItem
UserInteraction
```

Relationship overview:

```text
User
 |
 +---- Cart
 |
 +---- Orders
 |
 +---- UserInteractions


Category
 |
 +---- Products


Cart
 |
 +---- CartItems
        |
        +---- Product


Order
 |
 +---- OrderItems
        |
        +---- Product


UserInteraction
 |
 +---- User
 |
 +---- Product
```

---

## AI Recommendation Architecture

The AI recommendation service is implemented separately using FastAPI.

```text
User Interaction Data
VIEW / CART / PURCHASE
          |
          v
FastAPI Recommendation Service
          |
          +----------------------+
          |                      |
          v                      v
Product Catalog         User Interaction History
          |                      |
          +-----------+----------+
                      |
                      v
        Product Text Representation
         Product Name + Category
                      |
                      v
             TF-IDF Vectorization
                      |
                      v
           Product Feature Vectors
                      |
                      v
           Interaction Weighting
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
        VIEW=1      CART=2     PURCHASE=3
          |           |           |
          +-----------+-----------+
                      |
                      v
             User Preference Vector
                      |
                      v
              Cosine Similarity
                      |
                      v
               Product Ranking
                      |
                      v
          Personalized Recommendations
                      |
                      v
               SmartCart Homepage
```

---

## AI Service Communication

The FastAPI service retrieves product data from:

```text
http://localhost:8080/api/products
```

It retrieves interaction data from the Spring Boot backend.

Example recommendation request:

```text
GET http://127.0.0.1:8000/recommendations/{userId}
```

Example similar-product request:

```text
GET http://127.0.0.1:8000/recommend/similar/{productId}
```

---

## Recommendation Logic

The recommendation system uses:

```text
Product Name
+
Product Category
        |
        v
TF-IDF
        |
        v
Product Vectors
```

User behavior is weighted as:

| Interaction | Weight |
|---|---:|
| VIEW | 1 |
| CART | 2 |
| PURCHASE | 3 |

The resulting weighted user vector is compared with product vectors using cosine similarity.

Products with higher similarity are ranked higher.

---

## End-to-End User Flow

```text
Register
   |
   v
Login
   |
   v
Browse Products
   |
   v
Search / Filter
   |
   v
Open Product
   |
   v
VIEW Recorded
   |
   v
Add to Cart
   |
   v
CART Recorded
   |
   v
Update Cart
   |
   v
Checkout
   |
   v
Shipping Details
   |
   v
Payment Method
   |
   v
Place Order
   |
   v
PURCHASE Recorded
   |
   v
Cart Cleared
   |
   v
Order Confirmation
   |
   v
Order History
   |
   v
AI User Profile Updated
   |
   v
Personalized Recommendations
```

---

## Deployment Architecture — Future Direction

A production deployment could evolve toward:

```text
Browser
   |
   v
HTTPS
   |
   v
Spring Boot Application
   |
   +-----------> MySQL / Managed Database
   |
   +-----------> FastAPI Recommendation Service
   |
   +-----------> Redis
   |
   +-----------> Payment Gateway
   |
   +-----------> Email Service
```

Potential deployment technologies:

- Docker
- AWS EC2
- AWS RDS
- AWS ECS / EKS
- Application Load Balancer
- HTTPS
- Redis
- CI/CD pipeline
- CloudWatch
- Stripe or PayPal

---

## Key Architectural Decisions

### Separate AI Microservice

The recommendation engine runs independently from the Java application.

This separates:

- Transactional application logic
- Machine learning logic

It also allows the AI component to be updated independently.

### REST-Based Integration

Spring Boot and FastAPI communicate through REST APIs.

This keeps the system modular and makes future deployment changes easier.

### Behavioral Recommendation Signals

Recommendations use actual user behavior instead of only static product similarity.

The system tracks:

```text
VIEW
CART
PURCHASE
```

This creates more personalized recommendations.

### User-Specific Application Data

Cart and order data are associated with individual users instead of a single hard-coded user.

### Database-Driven Catalog

Products, image paths, descriptions, categories, and prices are stored in the database rather than hard-coded in the frontend.

---

## Current Security Model

The current version is designed as a portfolio application.

Implemented:

- BCrypt password hashing
- Password exclusion from API responses
- Separate user accounts
- User-specific carts
- User-specific orders

Recommended for production:

- Spring Security
- Server-side authentication
- JWT or secure sessions
- Role-based authorization
- HTTPS
- CSRF protection where required
- Secure cookies
- Strong server-side authorization
- PCI-compliant payment provider

---

## Summary

SmartCart demonstrates an architecture combining:

```text
Frontend Development
        +
Spring Boot REST APIs
        +
MySQL Persistence
        +
Authentication
        +
E-Commerce Workflows
        +
Behavior Tracking
        +
Python FastAPI
        +
Machine Learning
        =
AI-Powered Full-Stack E-Commerce Platform
```