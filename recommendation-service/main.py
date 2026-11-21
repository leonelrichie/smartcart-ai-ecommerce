from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import requests
import numpy as np

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


app = FastAPI()


# Allow Spring Boot frontend to call FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


SPRING_BOOT_URL = "http://localhost:8080"


# =========================================================
# HOME
# =========================================================

@app.get("/")
def home():

    return {
        "message": "AI Recommendation Service is working"
    }


# =========================================================
# GET PRODUCTS
# =========================================================

def get_products():

    response = requests.get(
        f"{SPRING_BOOT_URL}/api/products"
    )

    response.raise_for_status()

    return response.json()


# =========================================================
# GET USER INTERACTIONS
# =========================================================

def get_user_interactions(user_id):

    response = requests.get(
        f"{SPRING_BOOT_URL}/api/interactions/user/{user_id}"
    )

    response.raise_for_status()

    return response.json()


# =========================================================
# BUILD PRODUCT TEXT
# =========================================================

def build_product_text(product):

    name = product.get("name", "")

    category = ""

    if product.get("category"):
        category = product["category"].get(
            "name",
            ""
        )

    return f"{name} {category}"


# =========================================================
# SIMILAR PRODUCTS
# =========================================================

@app.get("/recommend/similar/{product_id}")
def similar_products(product_id: int):

    products = get_products()

    if len(products) < 2:

        return {
            "message":
                "Not enough products for recommendations"
        }


    texts = [
        build_product_text(product)
        for product in products
    ]


    vectorizer = TfidfVectorizer()

    matrix = vectorizer.fit_transform(texts)


    product_index = None


    for index, product in enumerate(products):

        if product["id"] == product_id:

            product_index = index

            break


    if product_index is None:

        return {
            "message": "Product not found"
        }


    scores = cosine_similarity(
        matrix[product_index],
        matrix
    )[0]


    recommendations = []


    for index, score in enumerate(scores):

        product = products[index]


        if product["id"] == product_id:
            continue


        recommendations.append({

            "id": product["id"],

            "name": product["name"],

            "price": product["price"],

            "score": round(
                float(score),
                3
            )
        })


    recommendations.sort(
        key=lambda item: item["score"],
        reverse=True
    )


    return recommendations[:3]


# =========================================================
# PERSONALIZED AI RECOMMENDATIONS
# =========================================================

@app.get("/recommendations/{user_id}")
def personalized_recommendations(
        user_id: int
):

    products = get_products()

    interactions = get_user_interactions(
        user_id
    )


    if not products:

        return []


    # -----------------------------------------
    # Product vectors
    # -----------------------------------------

    texts = [

        build_product_text(product)

        for product in products
    ]


    vectorizer = TfidfVectorizer()

    product_matrix = vectorizer.fit_transform(
        texts
    )


    product_index = {

        product["id"]: index

        for index, product
        in enumerate(products)
    }


    # -----------------------------------------
    # Interaction weights
    # -----------------------------------------

    interaction_weights = {

        "VIEW": 1.0,

        "CART": 2.0,

        "PURCHASE": 3.0
    }


    weighted_vectors = []

    purchased_ids = set()


    for interaction in interactions:

        product = interaction.get(
            "product"
        )

        if not product:

            continue


        product_id = product.get("id")

        interaction_type = interaction.get(
            "interactionType",
            "VIEW"
        )


        if interaction_type == "PURCHASE":

            purchased_ids.add(
                product_id
            )


        if product_id not in product_index:

            continue


        weight = interaction_weights.get(
            interaction_type,
            1.0
        )


        index = product_index[
            product_id
        ]


        vector = (
            product_matrix[index]
            .toarray()[0]
        )


        weighted_vectors.append(
            vector * weight
        )


    # -----------------------------------------
    # New user fallback
    # -----------------------------------------

    if not weighted_vectors:

        return [

            {
                "id": product["id"],
                "name": product["name"],
                "price": product["price"],
                "score": 0.1
            }

            for product in products[:3]
        ]


    # -----------------------------------------
    # Build user preference profile
    # -----------------------------------------

    user_profile = np.mean(
        weighted_vectors,
        axis=0
    )


    scores = cosine_similarity(

        user_profile.reshape(1, -1),

        product_matrix

    )[0]


    recommendations = []


    # -----------------------------------------
    # FIRST TRY:
    # Do not recommend purchased products
    #
    # VIEW and CART products ARE allowed.
    # -----------------------------------------

    for index, product in enumerate(
            products
    ):

        if product["id"] in purchased_ids:

            continue


        recommendations.append({

            "id":
                product["id"],

            "name":
                product["name"],

            "price":
                product["price"],

            "score":
                round(
                    float(scores[index]),
                    3
                )
        })


    # -----------------------------------------
    # FALLBACK:
    #
    # During testing you may have purchased
    # every product.
    #
    # In that case still return the best
    # matches so the demo never becomes empty.
    # -----------------------------------------

    if not recommendations:

        for index, product in enumerate(
                products
        ):

            recommendations.append({

                "id":
                    product["id"],

                "name":
                    product["name"],

                "price":
                    product["price"],

                "score":
                    round(
                        float(scores[index]),
                        3
                    )
            })


    recommendations.sort(

        key=lambda item: item["score"],

        reverse=True
    )


    return recommendations[:3]
