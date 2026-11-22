// ========================================
// GLOBAL VARIABLES
// ========================================

const userId = 1;

let allProducts = [];
let selectedCategory = "All";
let searchText = "";


// ========================================
// TOAST NOTIFICATION
// ========================================

function showToast(message, type = "success") {

    const toast =
        document.getElementById("toast");

    if (!toast) {
        return;
    }

    toast.textContent = message;

    toast.className =
        `toast ${type} show`;

    setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);
}


// ========================================
// LOAD PRODUCTS
// ========================================

async function loadProducts() {

    try {

        const response = await fetch(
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
        allProducts.filter(product => {

            // CATEGORY FILTER

            const matchesCategory =
                selectedCategory === "All" ||
                (
                    product.category &&
                    product.category.name ===
                    selectedCategory
                );


            // SEARCH FILTER

            const productName =
                product.name
                    ? product.name.toLowerCase()
                    : "";

            const productDescription =
                product.description
                    ? product.description.toLowerCase()
                    : "";

            const categoryName =
                product.category &&
                product.category.name
                    ? product.category.name.toLowerCase()
                    : "";


            const matchesSearch =
                normalizedSearch === "" ||
                productName.includes(
                    normalizedSearch
                ) ||
                productDescription.includes(
                    normalizedSearch
                ) ||
                categoryName.includes(
                    normalizedSearch
                );


            return (
                matchesCategory &&
                matchesSearch
            );
        });


    // NO PRODUCTS FOUND

    if (filteredProducts.length === 0) {

        container.innerHTML = `
            <div class="no-products">

                <h3>
                    No products found
                </h3>

                <p>
                    Try another search term
                    or category.
                </p>

            </div>
        `;

        return;
    }


    // DISPLAY PRODUCTS

    filteredProducts.forEach(product => {

        const card =
            document.createElement("div");

        card.className =
            "product-card";


        const imageUrl =
            product.imageUrl
                ? product.imageUrl
                : "/images/product-placeholder.jpeg";


        const categoryText =
            product.category
                ? product.category.name
                : "Uncategorized";


        card.innerHTML = `

            <img
                src="${imageUrl}"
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

                ${categoryText}

            </p>


            <button
                onclick="addToCart(${product.id})"
            >
                Add to Cart
            </button>

        `;


        container.appendChild(card);
    });
}


// ========================================
// SEARCH
// ========================================

function setupSearch() {

    const searchInput =
        document.getElementById(
            "product-search"
        );

    if (!searchInput) {
        return;
    }


    searchInput.addEventListener(
        "input",
        event => {

            searchText =
                event.target.value;

            renderProducts();
        }
    );
}


// ========================================
// CATEGORY FILTERS
// ========================================

function setupCategoryFilters() {

    const categoryButtons =
        document.querySelectorAll(
            ".category-filter"
        );


    categoryButtons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                selectedCategory =
                    button.dataset.category;


                // Remove active style
                // from all buttons

                categoryButtons.forEach(
                    categoryButton => {

                        categoryButton
                            .classList
                            .remove("active");
                    }
                );


                // Add active style
                // to selected button

                button
                    .classList
                    .add("active");


                renderProducts();
            }
        );
    });
}


// ========================================
// ADD TO CART
// ========================================

async function addToCart(productId) {

    const quantity = 1;

    try {

        // --------------------------------
        // ADD PRODUCT TO CART
        // --------------------------------

        const cartResponse =
            await fetch(

                `/api/cart/add` +
                `?userId=${userId}` +
                `&productId=${productId}` +
                `&quantity=${quantity}`,

                {
                    method: "POST"
                }
            );


        if (!cartResponse.ok) {

            throw new Error(
                `Cart API failed: ${cartResponse.status}`
            );
        }


        const cartData =
            await cartResponse.json();


        console.log(
            "Cart updated successfully:",
            cartData
        );


        // --------------------------------
        // RECORD CART INTERACTION
        // --------------------------------

        try {

            const trackingResponse =
                await fetch(

                    `/api/interactions` +
                    `?userId=${userId}` +
                    `&productId=${productId}` +
                    `&type=CART`,

                    {
                        method: "POST"
                    }
                );


            if (trackingResponse.ok) {

                console.log(
                    "CART interaction recorded."
                );

            } else {

                console.warn(
                    "Cart succeeded, but interaction tracking failed."
                );
            }

        } catch (trackingError) {

            console.warn(
                "AI interaction tracking error:",
                trackingError
            );
        }


        // --------------------------------
        // SUCCESS MESSAGE
        // --------------------------------

        showToast(
            "Product added to cart!",
            "success"
        );


        // --------------------------------
        // REFRESH AI RECOMMENDATIONS
        // --------------------------------

        loadRecommendations();


    } catch (cartError) {

        console.error(
            "Actual cart error:",
            cartError
        );


        showToast(
            "Failed to add product to cart.",
            "error"
        );
    }
}


// ========================================
// LOAD AI RECOMMENDATIONS
// ========================================

async function loadRecommendations() {

    const container =
        document.getElementById(
            "recommendation-container"
        );

    if (!container) {
        return;
    }


    try {

        const response = await fetch(
            `http://127.0.0.1:8000/recommendations/${userId}`,
            {
                cache: "no-store"
            }
        );


        if (!response.ok) {

            throw new Error(
                "AI recommendation service returned an error"
            );
        }


        const recommendations =
            await response.json();


        container.innerHTML = "";


        if (
            !Array.isArray(recommendations) ||
            recommendations.length === 0
        ) {

            container.innerHTML = `
                <p>
                    No recommendations
                    available yet.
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


                // Find complete product information
                // from Spring Boot product list.

                const fullProduct =
                    allProducts.find(
                        product =>
                            product.id ===
                            recommendation.id
                    );


                const imageUrl =
                    fullProduct &&
                    fullProduct.imageUrl
                        ? fullProduct.imageUrl
                        : "";


                const categoryName =
                    fullProduct &&
                    fullProduct.category
                        ? fullProduct.category.name
                        : "";


                const imageHtml =
                    imageUrl
                        ? `
                            <img
                                src="${imageUrl}"
                                alt="${recommendation.name}"
                                class="product-image"
                            />
                        `
                        : "";


                const categoryHtml =
                    categoryName
                        ? `
                            <p class="product-category">
                                ${categoryName}
                            </p>
                        `
                        : "";


                const score =
                    Number(
                        recommendation.score
                    );


                card.innerHTML = `

                    <div class="ai-badge">
                        AI Recommended
                    </div>


                    ${imageHtml}


                    <h3>

                        <a
                            href="/product.html?id=${recommendation.id}"
                            class="product-link"
                        >
                            ${recommendation.name}
                        </a>

                    </h3>


                    ${categoryHtml}


                    <p>

                        Price:
                        $${Number(
                    recommendation.price
                ).toFixed(2)}

                    </p>


                    <p class="ai-score">

                        Match Score:
                        ${
                    Number.isFinite(score)
                        ? (score * 100)
                            .toFixed(1)
                        : "0.0"
                }%

                    </p>


                    <button
                        onclick="addToCart(${recommendation.id})"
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
            "Error loading AI recommendations:",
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
// INITIALIZE HOMEPAGE
// ========================================

async function initializeHomepage() {

    // Setup UI controls

    setupSearch();

    setupCategoryFilters();


    // Products first because AI cards
    // use their image/category data.

    await loadProducts();


    // Then load recommendations

    await loadRecommendations();
}


// ========================================
// START APPLICATION
// ========================================

initializeHomepage();