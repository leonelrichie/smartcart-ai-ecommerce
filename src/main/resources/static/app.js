const userId = 1;
const productImages = {
    1: "/images/gaming-laptop.jpeg",
    2: "/images/gaming-mouse.jpeg",
    3: "/images/gaming-headphones.jpeg",
    4: "/images/wireless-earbuds.jpeg",
    5: "/images/mechanical-keyboard.jpeg"
};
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

function loadProducts() {

    fetch('/api/products')

        .then(response => {

            if (!response.ok) {
                throw new Error('Unable to load products');
            }

            return response.json();
        })

        .then(products => {

            const container =
                document.getElementById('product-container');

            container.innerHTML = '';

            products.forEach(product => {

                const card =
                    document.createElement('div');

                card.className = 'product-card';

                card.innerHTML = `
                     <img
                         src="${productImages[product.id]}"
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

                    <p>
                        Price:
                        $${Number(product.price).toFixed(2)}
                    </p>

                    ${
                    product.category
                        ? `
                                <p>
                                    Category:
                                    ${product.category.name}
                                </p>
                              `
                        : ''
                }

                    <button
                        onclick="addToCart(${product.id})"
                    >
                        Add to Cart
                    </button>
                `;

                container.appendChild(card);
            });
        })

        .catch(error => {

            console.error(
                'Error loading products:',
                error
            );

            document.getElementById(
                'product-container'
            ).innerHTML =
                '<p>Unable to load products.</p>';
        });
}



// ========================================
// ADD TO CART
// ========================================

async function addToCart(productId) {

    const quantity = 1;

    try {

        // 1. Add product to cart
        const cartResponse = await fetch(
            `/api/cart/add?userId=${userId}&productId=${productId}&quantity=${quantity}`,
            {
                method: 'POST'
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
            'Cart updated successfully:',
            cartData
        );


        // 2. Record CART interaction
        // Tracking failure should NOT break cart functionality

        try {

            const trackingResponse = await fetch(
                `/api/interactions?userId=${userId}&productId=${productId}&type=CART`,
                {
                    method: 'POST'
                }
            );

            if (trackingResponse.ok) {

                console.log(
                    'CART interaction recorded.'
                );

            } else {

                console.warn(
                    'Cart succeeded, but interaction tracking failed.'
                );
            }

        } catch (trackingError) {

            console.warn(
                'AI interaction tracking error:',
                trackingError
            );
        }


        // 3. Tell user cart succeeded
        showToast(
            "Product added to cart!",
            "success"
        );


        // 4. Refresh AI recommendations
        loadRecommendations();


    } catch (cartError) {

        console.error(
            'Actual cart error:',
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

function loadRecommendations() {

    const recommendationUserId = 1;

    fetch(
        `http://127.0.0.1:8000/recommendations/${recommendationUserId}`
    )

        .then(response => {

            if (!response.ok) {

                throw new Error(
                    'AI recommendation service returned an error'
                );
            }

            return response.json();
        })

        .then(recommendations => {

            const container =
                document.getElementById(
                    'recommendation-container'
                );

            if (!container) {
                return;
            }

            container.innerHTML = '';


            if (
                !Array.isArray(recommendations) ||
                recommendations.length === 0
            ) {

                container.innerHTML =
                    '<p>No recommendations available yet.</p>';

                return;
            }


            recommendations.forEach(product => {

                const card =
                    document.createElement('div');

                card.className =
                    'product-card recommendation-card';

                card.innerHTML = `

                    <div class="ai-badge">
                        AI Recommended
                    </div>

                    <h3>
                        <a
                            href="/product.html?id=${product.id}"
                            class="product-link"
                        >
                            ${product.name}
                        </a>
                    </h3>

                    <p>
                        Price:
                        $${Number(product.price).toFixed(2)}
                    </p>

                    <p class="ai-score">
                        Match Score:
                        ${(product.score * 100).toFixed(1)}%
                    </p>

                    <button
                        onclick="addToCart(${product.id})"
                    >
                        Add to Cart
                    </button>
                `;

                container.appendChild(card);
            });

        })

        .catch(error => {

            console.error(
                'Error loading AI recommendations:',
                error
            );

            const container =
                document.getElementById(
                    'recommendation-container'
                );

            if (container) {

                container.innerHTML =
                    '<p>AI recommendations are temporarily unavailable.</p>';
            }
        });
}



// ========================================
// INITIAL PAGE LOAD
// ========================================

loadProducts();
loadRecommendations();