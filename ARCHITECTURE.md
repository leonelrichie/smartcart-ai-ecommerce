# SmartCart Architecture

## High-Level Architecture

```text
                    ┌──────────────────────┐
                    │        User          │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │  SmartCart Frontend  │
                    │ HTML / CSS / JS      │
                    │ localhost:8080       │
                    └──────────┬───────────┘
                               │ REST API
                               ▼
                    ┌──────────────────────┐
                    │ Spring Boot Backend  │
                    │ Java + JPA/Hibernate │
                    │ Port 8080            │
                    └──────┬────────┬──────┘
                           │        │
                  Database │        │ Interaction Data
                           ▼        ▼
               ┌──────────────┐   ┌──────────────────┐
               │    MySQL     │   │ VIEW             │
               │ ecommerce_db │   │ CART             │
               │              │   │ PURCHASE         │
               └──────────────┘   └─────────┬────────┘
                                            │
                                            ▼
                                 ┌──────────────────────┐
                                 │ FastAPI AI Service   │
                                 │ Python               │
                                 │ Port 8000            │
                                 └──────────┬───────────┘
                                            │
                                            ▼
                                 ┌──────────────────────┐
                                 │ TF-IDF Vectorization │
                                 │ Cosine Similarity    │
                                 │ Behavior Weighting   │
                                 └──────────┬───────────┘
                                            │
                                            ▼
                                 ┌──────────────────────┐
                                 │ Personalized Product │
                                 │ Recommendations      │
                                 └──────────┬───────────┘
                                            │
                                            ▼
                                     SmartCart UI