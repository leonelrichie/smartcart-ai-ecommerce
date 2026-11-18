# SmartCart — AI-Powered E-Commerce Recommendation System

SmartCart is a full-stack AI-powered e-commerce application that provides personalized product recommendations based on user shopping behavior.

The application tracks user actions such as product views, cart additions, and purchases. These interactions are sent to a Python-based recommendation service that generates personalized recommendations using TF-IDF vectorization and cosine similarity.

---

## Features

- Product catalog
- Product details page
- Shopping cart
- Order checkout
- Order history
- Product categories
- User management
- Automatic VIEW interaction tracking
- Automatic CART interaction tracking
- Automatic PURCHASE interaction tracking
- Personalized AI recommendations
- Similar-product recommendations
- Real-time recommendation refresh
- Responsive SmartCart user interface

---

## Technology Stack

### Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API

### Backend

- Java
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate

### Database

- MySQL

### AI Recommendation Service

- Python
- FastAPI
- scikit-learn
- NumPy
- Requests

### Recommendation Techniques

- TF-IDF Vectorization
- Cosine Similarity
- Weighted user behavior analysis

### Development Tools

- IntelliJ IDEA
- Postman
- Terminal
- Git
- GitHub

---

## System Architecture

```text
User
  |
  v
SmartCart Frontend
HTML / CSS / JavaScript
  |
  v
Spring Boot REST API
Port 8080
  |
  +----------------------+
  |                      |
  v                      v
MySQL Database      User Interaction Data
                   VIEW / CART / PURCHASE
                          |
                          v
                FastAPI AI Service
                     Port 8000
                          |
                          v
                 TF-IDF Vectorizer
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

## Main Application Flow

### Product Browsing

Users can browse all available products from the SmartCart homepage.

The frontend requests product data from:

```text
GET /api/products
```

---

### Product Details

When a user selects a product, SmartCart opens a dedicated product details page.

Example:

```text
/product.html?id=2
```

Opening the page automatically creates a:

```text
VIEW
```

interaction.

---

### Shopping Cart

Users can add products to their shopping cart.

Example API:

```text
POST /api/cart/add?userId=1&productId=2&quantity=1
```

SmartCart automatically records a:

```text
CART
```

interaction when the user adds a product.

---

### Checkout

Users can place an order from the cart.

Example:

```text
POST /api/orders/place?userId=1
```

The application creates:

- Order
- Order items
- Product quantities
- Product prices
- Order total
- Order status

After successful checkout, the cart is cleared.

SmartCart also records:

```text
PURCHASE
```

interactions.

---

## User Interaction Model

The recommendation system uses three types of behavioral signals:

| Interaction | Weight |
|---|---:|
| VIEW | 1 |
| CART | 2 |
| PURCHASE | 3 |

Purchase activity receives the highest weight because it represents the strongest level of user interest.

---

## AI Recommendation Engine

The recommendation engine runs as a separate Python FastAPI service.

The service retrieves:

- Products from Spring Boot
- User interaction history from Spring Boot

It then builds a user preference profile.

### Recommendation process

```text
Product data
    |
    v
Create product text representation
    |
    v
TF-IDF Vectorization
    |
    v
User interaction weighting
    |
    v
User preference vector
    |
    v
Cosine Similarity
    |
    v
Rank products
    |
    v
Top recommendations
```

---

## Personalized Recommendations API

Example:

```text
GET http://127.0.0.1:8000/recommendations/1
```

Example response:

```json
[
  {
    "id": 5,
    "name": "Mechanical Gaming Keyboard",
    "price": 89.99,
    "score": 0.281
  }
]
```

The frontend converts the score into a percentage and displays it as a match score.

Example:

```text
Match Score: 28.1%
```

---

## Similar Product Recommendations

The AI service can also recommend products similar to a selected product.

Example:

```text
GET http://127.0.0.1:8000/recommend/similar/1
```

The system compares TF-IDF product vectors using cosine similarity.

---

## Spring Boot API Endpoints

### Products

```text
GET /api/products
GET /api/products/{id}
POST /api/products
```

### Categories

```text
GET /api/categories
POST /api/categories
```

### Cart

```text
POST /api/cart/add
GET /api/cart/{userId}
```

### Orders

```text
POST /api/orders/place?userId={userId}
GET /api/orders/user/{userId}
```

### User Interactions

```text
POST /api/interactions
GET /api/interactions/user/{userId}
```

---

## Database Entities

SmartCart uses the following main entities:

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

### Relationships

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
```

---

## Running the Project

### Start MySQL

Make sure the MySQL server is running.

The application uses:

```text
ecommerce_db
```

---

### Start Spring Boot

Open the Spring Boot project in IntelliJ IDEA.

Run:

```text
EcommerceBackendApplication
```

The application starts on:

```text
http://localhost:8080
```

---

### Start the AI Recommendation Service

Open Terminal:

```bash
cd ~/IdeaProjects/recommendation-service
```

Activate the Python environment:

```bash
source .venv/bin/activate
```

Start FastAPI:

```bash
uvicorn main:app --reload
```

The AI service runs on:

```text
http://127.0.0.1:8000
```

---

## Testing

Postman was used to test REST APIs.

Important test endpoints include:

```text
GET http://localhost:8080/api/products
GET http://localhost:8080/api/orders/user/1
GET http://localhost:8080/api/interactions/user/1
GET http://127.0.0.1:8000/recommendations/1
```

---

## Example User Journey

```text
User opens SmartCart
        |
        v
Browse products
        |
        v
Open Gaming Mouse
        |
        v
VIEW interaction recorded
        |
        v
Add Gaming Mouse to cart
        |
        v
CART interaction recorded
        |
        v
Checkout
        |
        v
Order created
        |
        v
PURCHASE interaction recorded
        |
        v
AI updates user preference profile
        |
        v
Personalized recommendations displayed
```

---

## Project Highlights

- Developed a complete full-stack e-commerce application using Spring Boot and JavaScript.
- Implemented REST APIs using Spring Boot and Spring Data JPA.
- Integrated MySQL for persistent application data.
- Built a separate Python FastAPI recommendation microservice.
- Implemented TF-IDF and cosine similarity for product recommendations.
- Created behavior-based personalization using VIEW, CART, and PURCHASE events.
- Integrated the Java backend with a Python AI service.
- Built automatic interaction tracking from frontend activity.
- Implemented cart, checkout, order history, and order-item persistence.
- Designed a modern responsive SmartCart user interface.

---

## Future Improvements

Possible future enhancements include:

- User registration and login
- Spring Security
- JWT authentication
- Product images
- Search and filters
- Product ratings and reviews
- Payment gateway integration
- Admin dashboard
- Inventory management
- Collaborative filtering
- Neural recommendation models
- Docker deployment
- AWS deployment
- Redis caching
- Recommendation model monitoring

---

## Author

Developed as a full-stack AI e-commerce project demonstrating:

- Java backend development
- REST API design
- Database integration
- Frontend development
- Python microservices
- Machine learning integration
- Personalized recommendation systems