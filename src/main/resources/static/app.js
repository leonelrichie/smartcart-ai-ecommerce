// ========================================
// SMARTCART HOMEPAGE
// ========================================

let allProducts = [];
let selectedCategory = "All";
let searchText = "";


// ========================================
// GET CURRENT USER
// ========================================

function getUserId() {

    return getCurrentUserId();
}


// ========================================
// TOAST
// ========================================

function showToast(
    message,
    type = "success"
) {

    const toast =
        document.getElementById(
            "toast"
        );

    if (!toast) {
        return;
    }

    toast.textContent =
        message;

    toast.className =
        `toast ${type} show`;

    setTimeout(
        () => {

            toast.classList.remove(
                "show"
            );

        },
        2500
    );
}


// ========================================
// LOAD PRODUCTS
// ========================================

async function loadProducts() {

    try {

        const response =
            await fetch(
                "/api/products",
                {
                    cache: "no-store"
                }
            );

        if (!response.ok) {

            throw new Error(
                "Unable to load products"
            );
        }

        allProducts =
            await response.json();

        renderProducts();

    } catch (error) {

        console.error(
            "Product loading error:",
            error
        );

        const container =
            document.getElementById(
                "product-container"
            );

        if (container) {

            container.innerHTML =
                "<p>Unable to load products.</p>";
        }
    }
}


// ========================================
// RENDER PRODUCTS
// ========================================

function renderProducts() {

    const container =
        document.getElementById(
            "product-container"
        );

    if (!container) {
        return;
    }

    container.innerHTML = "";


    const normalizedSearch =
        searchText
            .trim()
            .toLowerCase();


    const filteredProducts =
        allProducts.filter(
            product => {

                const matchesCategory =
                    selectedCategory === "All" ||
                    (
                        product.category &&
                        product.category.name ===
                        selectedCategory
                    );


                const name =
                    product.name
                        ? product.name
                            .toLowerCase()
                        : "";


                const description =
                    product.description
                        ? product.description
                            .toLowerCase()
                        : "";


                const category =
                    product.category
                        ? product.category.name
                            .toLowerCase()
                        : "";


                const matchesSearch =
                    normalizedSearch === "" ||
                    name.includes(
                        normalizedSearch
                    ) ||
                    description.includes(
                        normalizedSearch
                    ) ||
                    category.includes(
                        normalizedSearch
                    );


                return (
                    matchesCategory &&
                    matchesSearch
                );
            }
        );


    if (
        filteredProducts.length === 0
    ) {

        container.innerHTML = `

            <div class="no-products">

                <h3>
                    No products found
                </h3>

                <p>
                    Try another search
                    or category.
                </p>

            </div>
        `;

        return;
    }


    filteredProducts.forEach(
        product => {

            const card =
                document.createElement(
                    "div"
                );

            card.className =
                "product-card";


            const category =
                product.category
                    ? product.category.name
                    : "Uncategorized";


            card.innerHTML = `

                <img
                    src="${product.imageUrl}"
                    alt="${product.name}"
                    class="product-image"
                />


                <h3>

                    <a
                        href="/product.html?id=${product.id}"
                        class="product-link"
                    >
                        ${product.name}
                    </a>

                </h3>


                <p class="product-price">

                    Price:
                    $${Number(
                product.price
            ).toFixed(2)}

                </p>


                <p class="product-category">

                    ${category}

                </p>


                <button
                    onclick="addToCart(
                        ${product.id}
                    )"
                >
                    Add to Cart
                </button>

            `;


            container.appendChild(
                card
            );
        }
    );
}


// ========================================
// SEARCH
// ========================================

function setupSearch() {

    const input =
        document.getElementById(
            "product-search"
        );

    if (!input) {
        return;
    }


    input.addEventListener(
        "input",
        event => {

            searchText =
                event.target.value;

            renderProducts();
        }
    );
}


// ========================================
// CATEGORY FILTER
// ========================================

function setupCategoryFilters() {

    const buttons =
        document.querySelectorAll(
            ".category-filter"
        );


    buttons.forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    selectedCategory =
                        button.dataset.category;


                    buttons.forEach(
                        item => {

                            item
                                .classList
                                .remove(
                                    "active"
                                );
                        }
                    );


                    button
                        .classList
                        .add(
                            "active"
                        );


                    renderProducts();
                }
            );
        }
    );
}


// ========================================
// ADD TO CART
// ========================================

async function addToCart(
    productId
) {

    const userId =
        getUserId();


    // USER MUST LOGIN FIRST

    if (!userId) {

        showToast(
            "Please login to add products to your cart.",
            "error"
        );


        setTimeout(
            () => {

                window.location.href =
                    "/login.html";

            },
            1000
        );

        return;
    }


    try {

        const response =
            await fetch(

                `/api/cart/add` +
                `?userId=${userId}` +
                `&productId=${productId}` +
                `&quantity=1`,

                {
                    method: "POST"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to add product"
            );
        }


        await response.json();


        // --------------------------------
        // RECORD CART INTERACTION
        // --------------------------------

        try {

            await fetch(

                `/api/interactions` +
                `?userId=${userId}` +
                `&productId=${productId}` +
                `&type=CART`,

                {
                    method: "POST"
                }
            );

        } catch (
            trackingError
            ) {

            console.warn(
                "Interaction tracking failed:",
                trackingError
            );
        }


        showToast(
            "Product added to cart!",
            "success"
        );


        await loadRecommendations();


    } catch (error) {

        console.error(
            "Add to cart error:",
            error
        );


        showToast(
            "Failed to add product to cart.",
            "error"
        );
    }
}


// ========================================
// AI RECOMMENDATIONS
// ========================================

async function loadRecommendations() {

    const container =
        document.getElementById(
            "recommendation-container"
        );

    if (!container) {
        return;
    }


    const userId =
        getUserId();


    // NO USER LOGGED IN

    if (!userId) {

        container.innerHTML = `

            <div class="login-recommendation">

                <p>
                    Login to get personalized
                    AI recommendations.
                </p>

                <a
                    href="/login.html"
                    class="recommendation-login-btn"
                >
                    Login
                </a>

            </div>
        `;

        return;
    }


    try {

        const response =
            await fetch(
                `http://127.0.0.1:8000/recommendations/${userId}`,
                {
                    cache: "no-store"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Recommendation service error"
            );
        }


        const recommendations =
            await response.json();


        container.innerHTML = "";


        if (
            !Array.isArray(
                recommendations
            ) ||
            recommendations.length === 0
        ) {

            container.innerHTML = `
                <p>
                    Browse and interact with
                    products to improve your
                    recommendations.
                </p>
            `;

            return;
        }


        recommendations.forEach(
            recommendation => {

                const card =
                    document.createElement(
                        "div"
                    );

                card.className =
                    "product-card recommendation-card";


                const fullProduct =
                    allProducts.find(
                        product =>
                            product.id ===
                            recommendation.id
                    );


                const imageUrl =
                    fullProduct
                        ? fullProduct.imageUrl
                        : "";


                const category =
                    fullProduct &&
                    fullProduct.category
                        ? fullProduct
                            .category.name
                        : "";


                card.innerHTML = `

                    <div class="ai-badge">
                        AI Recommended
                    </div>


                    ${
                    imageUrl
                        ? `
                                <img
                                    src="${imageUrl}"
                                    alt="${recommendation.name}"
                                    class="product-image"
                                />
                            `
                        : ""
                }


                    <h3>

                        <a
                            href="/product.html?id=${recommendation.id}"
                            class="product-link"
                        >
                            ${recommendation.name}
                        </a>

                    </h3>


                    ${
                    category
                        ? `
                                <p class="product-category">
                                    ${category}
                                </p>
                            `
                        : ""
                }


                    <p>

                        Price:
                        $${Number(
                    recommendation.price
                ).toFixed(2)}

                    </p>


                    <p class="ai-score">

                        Match Score:
                        ${(
                    Number(
                        recommendation.score
                    ) * 100
                ).toFixed(1)}%

                    </p>


                    <button
                        onclick="addToCart(
                            ${recommendation.id}
                        )"
                    >
                        Add to Cart
                    </button>

                `;


                container.appendChild(
                    card
                );
            }
        );


    } catch (error) {

        console.error(
            "Recommendation error:",
            error
        );


        container.innerHTML = `
            <p>
                AI recommendations are
                temporarily unavailable.
            </p>
        `;
    }
}


// ========================================
// START HOMEPAGE
// ========================================

async function initializeHomepage() {

    setupSearch();

    setupCategoryFilters();

    await loadProducts();

    await loadRecommendations();
}


initializeHomepage();