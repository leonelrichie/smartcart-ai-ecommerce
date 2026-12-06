# SmartCart — AI-Powered E-Commerce Platform

SmartCart is a full-stack AI-powered e-commerce application built with Java Spring Boot, MySQL, JavaScript, and Python FastAPI.

The platform supports product browsing, search, category filtering, user registration and login, user-specific shopping carts, order history, checkout, demo payment options, and personalized AI recommendations.

SmartCart tracks user behavior through VIEW, CART, and PURCHASE interactions. These behavioral signals are processed by a Python recommendation service using TF-IDF vectorization, weighted interaction scoring, and cosine similarity to generate personalized product recommendations.

---

## Features

### Product Catalog

- 20+ products
- Product images
- Product descriptions
- Product prices
- Product categories
- Product details pages
- Search by product name, description, or category
- Category filtering

### Categories

SmartCart currently includes:

- Electronics
- Home & Kitchen
- Fitness
- Office
- Fashion

### Authentication

- User registration
- User login
- Logout
- BCrypt password hashing
- User-specific shopping sessions
- Logged-in user information stored on the frontend for demo session handling

### Shopping Cart

- Add products to cart
- User-specific cart
- Increase quantity
- Decrease quantity
- Remove products
- Automatic subtotal calculation
- Automatic order-total calculation
- Product images displayed inside the cart

### Checkout

- Shipping information form
- Order summary
- Payment method selection
- Credit / Debit Card demo interface
- PayPal demo option
- Cash on Delivery demo option
- Client-side checkout validation
- Order confirmation page

SmartCart does not store card numbers, CVVs, or expiry details.

### Orders

- Place orders
- User-specific order history
- Order items
- Quantity information
- Product prices
- Order totals
- Order status
- Order confirmation page

### AI Recommendations

- Personalized recommendations
- Similar-product recommendations
- VIEW behavior tracking
- CART behavior tracking
- PURCHASE behavior tracking
- Weighted interaction scoring
- TF-IDF product representation
- Cosine similarity
- Real-time recommendation refresh

### User Interface

- Responsive product cards
- Product images
- Search interface
- Category filters
- Product hover animations
- Button animations
- Toast notifications
- Checkout interface
- Order confirmation interface
- Login and registration pages

---

## Technology Stack

### Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API
- Local Storage
- Session Storage

### Backend

- Java
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- BCrypt password hashing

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
- Weighted behavioral signals
- User preference vectors

### Development Tools

- IntelliJ IDEA
- Postman
- Terminal
- Git
- GitHub
- Maven

---

## System Architecture

```text
                         User
                           |
                           v
              SmartCart Web Application
              HTML / CSS / JavaScript
                           |
           +---------------+---------------+
           |                               |
           v                               v
      Authentication                 Product Catalog
 Register / Login / Logout      Search / Categories / Cart
           |                               |
           +---------------+---------------+
                           |
                           v
                Spring Boot REST API
                     Port 8080
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
        MySQL          Orders / Cart   User Interactions
                                       VIEW / CART /
                                         PURCHASE
                                            |
                                            v
                                FastAPI AI Service
                                     Port 8000
                                            |
                                            v
                                   TF-IDF Vectors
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

## Application Flow

```text
Register / Login
       |
       v
SmartCart Homepage
       |
       +-----------------------------+
       |                             |
       v                             v
 Search / Categories          AI Recommendations
       |                             |
       +--------------+--------------+
                      |
                      v
               Product Details
                      |
                      v
                  Add to Cart
                      |
                      v
               Shopping Cart
                      |
            +---------+---------+
            |         |         |
            v         v         v
          Increase  Decrease   Remove
          Quantity  Quantity    Item
                      |
                      v
                  Checkout
                      |
                      v
             Shipping Information
                      |
                      v
               Payment Method
                      |
                      v
                 Place Order
                      |
                      v
              Order Confirmation
                      |
                      v
                 My Orders
```

---

## Authentication Flow

Users can create an account using:

```text
POST /api/users/register
```

Example request:

```json
{
  "name": "Test User",
  "email": "test@smartcart.com",
  "password": "SmartCart123"
}
```

Passwords are hashed using BCrypt before being stored.

Users can login using:

```text
POST /api/users/login
```

Example request:

```json
{
  "email": "test@smartcart.com",
  "password": "SmartCart123"
}
```

Example response:

```json
{
  "id": 3,
  "name": "Test User",
  "email": "test@smartcart.com"
}
```

The password is never returned in API responses.

---

## Product Catalog

Products are stored in MySQL and returned through:

```text
GET /api/products
```

Example product:

```json
{
  "id": 2,
  "name": "Gaming Mouse",
  "description": "Ergonomic gaming mouse with responsive controls and customizable performance.",
  "price": 49.99,
  "imageUrl": "/images/gaming-mouse.jpeg",
  "category": {
    "id": 2,
    "name": "Electronics"
  }
}
```

Products are no longer dependent on hard-coded JavaScript image mappings. Each product stores its own image path in the database.

---

## Search and Category Filtering

The homepage supports instant product filtering.

Users can search by:

- Product name
- Product description
- Category

Category buttons include:

```text
All
Electronics
Home & Kitchen
Fitness
Office
Fashion
```

Search and category filtering can be used together.

Example:

```text
Category: Home & Kitchen
Search: coffee
```

Result:

```text
Coffee Maker
```

---

## Product Details

Example page:

```text
/product.html?id=2
```

The product details page displays:

- Product image
- Product name
- Price
- Category
- Description
- Add to Cart button

If the user is logged in, opening a product automatically records a VIEW interaction.

---

## Shopping Cart

Products are added using:

```text
POST /api/cart/add
```

Example:

```text
POST /api/cart/add?userId=3&productId=2&quantity=1
```

Cart contents:

```text
GET /api/cart/{userId}
```

Users can:

- Increase quantity
- Decrease quantity
- Remove products
- View subtotals
- View order total

Quantity update:

```text
PUT /api/cart/update
```

Remove product:

```text
DELETE /api/cart/remove
```

Each registered user has a separate cart.

---

## Checkout and Payment

The cart redirects users to:

```text
/checkout.html
```

The checkout page contains:

### Shipping Information

- Full Name
- Street Address
- City
- State
- ZIP Code

### Payment Methods

- Credit / Debit Card
- PayPal
- Cash on Delivery

The current payment interface is designed for demonstration purposes.

Card details are validated only in the browser and are not stored by SmartCart.

For a production system, payment processing should be delegated to a PCI-compliant provider such as Stripe, PayPal, or another payment gateway.

---

## Order Placement

Orders are created using:

```text
POST /api/orders/place?userId={userId}
```

The application creates:

- Order
- Order items
- Product references
- Product quantities
- Product prices
- Total amount
- Order status

After a successful order:

- The cart is cleared
- PURCHASE interactions are recorded
- The user is redirected to the order confirmation page

Example confirmation:

```text
Order ID: #7
Total: $49.99
Status: PLACED
```

---

## Order History

User-specific orders are retrieved through:

```text
GET /api/orders/user/{userId}
```

The Orders page displays:

- Order ID
- Order status
- Order total
- Product names
- Product images
- Quantities
- Individual prices
- Item totals

Each user sees only their own order history.

---

## User Interaction Model

SmartCart uses three behavioral signals:

| Interaction | Weight |
|---|---:|
| VIEW | 1 |
| CART | 2 |
| PURCHASE | 3 |

A purchase receives the highest weight because it represents the strongest demonstrated user interest.

---

## AI Recommendation Engine

The recommendation engine runs as a separate Python FastAPI microservice.

It retrieves:

- Product information from Spring Boot
- User interaction history from Spring Boot

The AI service creates product text representations using product names and categories.

### Recommendation Pipeline

```text
Products
   |
   v
Product Name + Category Text
   |
   v
TF-IDF Vectorization
   |
   v
User Interactions
VIEW / CART / PURCHASE
   |
   v
Weighted Interaction Vectors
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
Top Recommendations
   |
   v
SmartCart Homepage
```

---

## Personalized Recommendations API

Example:

```text
GET http://127.0.0.1:8000/recommendations/3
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

The frontend converts the recommendation score into a percentage:

```text
Match Score: 28.1%
```

---

## Similar Product Recommendations

SmartCart also supports product-to-product recommendations.

Example:

```text
GET http://127.0.0.1:8000/recommend/similar/1
```

The system calculates cosine similarity between TF-IDF product vectors and returns the most similar products.

---

## Spring Boot API Endpoints

### Users

```text
POST /api/users/register
POST /api/users/login
GET  /api/users/{id}
```

### Products

```text
GET /api/products
GET /api/products/{id}
GET /api/products/search?q={query}
GET /api/products/category/{categoryId}
```

### Categories

```text
GET /api/categories
POST /api/categories
```

### Cart

```text
POST   /api/cart/add
GET    /api/cart/{userId}
PUT    /api/cart/update
DELETE /api/cart/remove
```

### Orders

```text
POST /api/orders/place?userId={userId}
GET  /api/orders/user/{userId}
```

### User Interactions

```text
POST /api/interactions
GET  /api/interactions/user/{userId}
```

---

## Database Entities

SmartCart uses:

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


UserInteraction
 |
 +---- User
 |
 +---- Product
```

---

## Project Structure

```text
smartcart-ai-ecommerce/
|
├── src/
|   └── main/
|       ├── java/
|       |   └── com/leonel/ecommerce/
|       |       ├── config/
|       |       ├── controller/
|       |       ├── model/
|       |       ├── repository/
|       |       └── service/
|       |
|       └── resources/
|           ├── static/
|           |   ├── images/
|           |   ├── index.html
|           |   ├── product.html
|           |   ├── cart.html
|           |   ├── orders.html
|           |   ├── login.html
|           |   ├── register.html
|           |   ├── checkout.html
|           |   ├── order-success.html
|           |   ├── app.js
|           |   ├── product.js
|           |   ├── cart.js
|           |   ├── orders.js
|           |   ├── auth.js
|           |   ├── session.js
|           |   ├── checkout.js
|           |   └── style.css
|           |
|           └── application.properties
|
├── recommendation-service/
|   ├── main.py
|   └── requirements.txt
|
├── README.md
├── ARCHITECTURE.md
├── pom.xml
└── .gitignore
```

---

## Running the Project

### Requirements

Install:

- Java
- Maven
- MySQL
- Python
- pip

---

## Start MySQL

Make sure the MySQL server is running.

Database:

```text
ecommerce_db
```

Spring Boot uses Hibernate schema updates:

```properties
spring.jpa.hibernate.ddl-auto=update
```

---

## Start Spring Boot

Open the project in IntelliJ IDEA.

Run:

```text
EcommerceBackendApplication
```

Or from Terminal:

```bash
./mvnw spring-boot:run
```

SmartCart runs at:

```text
http://localhost:8080
```

---

## Start the AI Recommendation Service

From the project root:

```bash
cd recommendation-service
```

Create or activate a virtual environment.

Example:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
uvicorn main:app --reload
```

The AI service runs at:

```text
http://127.0.0.1:8000
```

---

## Testing

Postman was used for REST API testing.

Example endpoints:

```text
GET  http://localhost:8080/api/products
POST http://localhost:8080/api/users/register
POST http://localhost:8080/api/users/login
GET  http://localhost:8080/api/cart/3
GET  http://localhost:8080/api/orders/user/3
GET  http://localhost:8080/api/interactions/user/3
GET  http://127.0.0.1:8000/recommendations/3
```

The user ID depends on the registered account and should not be assumed to always be `3`.

---

## Example User Journey

```text
User registers
      |
      v
User logs in
      |
      v
Searches / filters products
      |
      v
Opens product
      |
      v
VIEW interaction recorded
      |
      v
Adds product to cart
      |
      v
CART interaction recorded
      |
      v
Updates cart quantity
      |
      v
Proceeds to checkout
      |
      v
Enters shipping information
      |
      v
Selects payment method
      |
      v
Places order
      |
      v
PURCHASE interaction recorded
      |
      v
Cart cleared
      |
      v
Order confirmation displayed
      |
      v
Order appears in My Orders
      |
      v
AI preference profile updates
      |
      v
Personalized recommendations refresh
```

---

## Project Highlights

- Developed a complete full-stack e-commerce application using Java Spring Boot and JavaScript.
- Designed REST APIs for users, products, categories, carts, orders, and user interactions.
- Integrated MySQL with Spring Data JPA and Hibernate.
- Implemented registration, login, logout, and BCrypt password hashing.
- Created user-specific carts and order histories.
- Built search and category-filtering functionality.
- Developed product details, quantity controls, cart removal, and checkout workflows.
- Built a checkout interface with shipping and demo payment methods.
- Created a separate Python FastAPI AI recommendation microservice.
- Implemented TF-IDF and cosine similarity for recommendation generation.
- Developed weighted personalization using VIEW, CART, and PURCHASE activity.
- Integrated Java and Python services through REST APIs.
- Added automatic behavioral tracking from frontend interactions.
- Built responsive product cards, animations, product images, toast notifications, and order-confirmation UI.
- Managed source code and project versions using Git and GitHub.

---

## Security Considerations

SmartCart currently hashes user passwords using BCrypt.

The payment page is for demonstration only.

SmartCart does not persist:

- Card numbers
- CVVs
- Card expiry values

A production version should additionally use:

- Spring Security
- Server-managed sessions or JWT
- CSRF protection where appropriate
- HTTPS
- Secure cookies
- Input validation
- Authorization checks on all user-owned resources
- PCI-compliant third-party payment processing

---
## Screenshots

### Home Page

![SmartCart Home](docs/screenshots/home.png)

### Product Details

![Product Details](docs/screenshots/product.png)

### Shopping Cart

![Shopping Cart](docs/screenshots/cart.png)

### Checkout

![Checkout](docs/screenshots/checkout.png)

### Order Confirmation

![Order Confirmation](docs/screenshots/order-success.png)

---
## Future Improvements

Possible future enhancements include:

- Production-grade Spring Security authentication
- JWT or server-side sessions
- Stripe or PayPal payment gateway integration
- Email order confirmations
- Product ratings and reviews
- Wishlist functionality
- Admin dashboard
- Product inventory management
- Pagination
- Advanced search
- Price filtering
- Sorting
- Discount codes
- Delivery tracking
- Collaborative filtering
- Hybrid recommendation models
- Neural recommendation models
- Redis caching
- Docker deployment
- AWS deployment
- CI/CD pipeline
- Recommendation model monitoring

---

## Author

SmartCart was developed as a full-stack AI e-commerce portfolio project demonstrating:

- Java backend development
- Spring Boot
- REST API design
- MySQL database integration
- Authentication
- Frontend development
- JavaScript
- Python microservices
- FastAPI
- Machine learning integration
- Personalized recommendation systems
- Git and GitHub
- Full-stack system architecture