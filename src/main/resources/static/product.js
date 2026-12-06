// ========================================
// SMARTCART PRODUCT DETAILS
// ========================================


// ========================================
// GET LOGGED-IN USER
// ========================================

function getProductPageUser() {

    const storedUser =
        localStorage.getItem("smartcartUser");

    if (!storedUser) {
        return null;
    }

    try {

        return JSON.parse(storedUser);

    } catch (error) {

        console.error(
            "Unable to read logged-in user:",
            error
        );

        return null;
    }
}


// ========================================
// PRODUCT ID
// ========================================

const params =
    new URLSearchParams(
        window.location.search
    );

const productId =
    params.get("id");


// ========================================
// INITIAL LOAD
// ========================================

if (!productId) {

    const container =
        document.getElementById(
            "product-details-container"
        );

    if (container) {

        container.innerHTML =
            "<p>Product not found.</p>";
    }

} else {

    loadProduct();
}


// ========================================
// LOAD PRODUCT
// ========================================

async function loadProduct() {

    const container =
        document.getElementById(
            "product-details-container"
        );

    try {

        const response =
            await fetch(
                `/api/products/${productId}`,
                {
                    cache: "no-store"
                }
            );


        if (!response.ok) {

            throw new Error(
                `Product API returned ${response.status}`
            );
        }


        const product =
            await response.json();


        displayProduct(product);


        // Record VIEW only for logged-in users

        const user =
            getProductPageUser();


        if (user && user.id) {

            recordViewInteraction(
                user.id,
                product.id
            );
        }


    } catch (error) {

        console.error(
            "Product loading error:",
            error
        );


        if (container) {

            container.innerHTML =
                "<p>Unable to load product.</p>";
        }
    }
}


// ========================================
// DISPLAY PRODUCT
// ========================================

function displayProduct(product) {

    const container =
        document.getElementById(
            "product-details-container"
        );


    if (!container) {
        return;
    }


    const categoryHtml =
        product.category
            ? `
                <p>
                    Category:
                    <strong>
                        ${product.category.name}
                    </strong>
                </p>
            `
            : "";


    const descriptionHtml =
        product.description
            ? `
                <p class="product-description">
                    ${product.description}
                </p>
            `
            : "";


    container.innerHTML = `

        <img
            src="${product.imageUrl}"
            alt="${product.name}"
            class="product-detail-image"
        />

        <div class="product-details-card">

            <p class="eyebrow">
                PRODUCT DETAILS
            </p>

            <h2>
                ${product.name}
            </h2>

            <p class="product-details-price">
                $${Number(product.price).toFixed(2)}
            </p>

            ${categoryHtml}

            ${descriptionHtml}

            <button
                onclick="addProductToCart(${product.id})"
                class="details-cart-button"
            >
                Add to Cart
            </button>

            <a
                href="/"
                class="back-to-products"
            >
                ← Back to Products
            </a>

        </div>
    `;
}


// ========================================
// RECORD VIEW
// ========================================

async function recordViewInteraction(
    userId,
    productId
) {

    try {

        const response =
            await fetch(

                `/api/interactions` +
                `?userId=${userId}` +
                `&productId=${productId}` +
                `&type=VIEW`,

                {
                    method: "POST"
                }
            );


        if (response.ok) {

            console.log(
                "VIEW interaction recorded."
            );

        } else {

            console.warn(
                "VIEW interaction was not recorded."
            );
        }


    } catch (error) {

        console.warn(
            "VIEW tracking error:",
            error
        );
    }
}


// ========================================
// ADD TO CART
// ========================================

async function addProductToCart(
    productId
) {

    const user =
        getProductPageUser();


    if (!user || !user.id) {

        alert(
            "Please login before adding products to your cart."
        );

        window.location.href =
            "/login.html";

        return;
    }


    try {

        const response =
            await fetch(

                `/api/cart/add` +
                `?userId=${user.id}` +
                `&productId=${productId}` +
                `&quantity=1`,

                {
                    method: "POST"
                }
            );


        if (!response.ok) {

            throw new Error(
                `Cart API failed: ${response.status}`
            );
        }


        // CART interaction

        try {

            await fetch(

                `/api/interactions` +
                `?userId=${user.id}` +
                `&productId=${productId}` +
                `&type=CART`,

                {
                    method: "POST"
                }
            );

        } catch (trackingError) {

            console.warn(
                "CART tracking failed:",
                trackingError
            );
        }


        alert(
            "Product added to cart!"
        );


    } catch (error) {

        console.error(
            "Add to cart error:",
            error
        );

        alert(
            "Unable to add product to cart."
        );
    }
}