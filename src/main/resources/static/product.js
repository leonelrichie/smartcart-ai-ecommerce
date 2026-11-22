const userId = 1;
const productImages = {
    1: "/images/gaming-laptop.jpeg",
    2: "/images/gaming-mouse.jpeg",
    3: "/images/gaming-headphones.jpeg",
    4: "/images/wireless-earbuds.jpeg",
    5: "/images/mechanical-keyboard.jpeg"
};

const params = new URLSearchParams(window.location.search);
const productId = params.get('id');


if (!productId) {

    document.getElementById(
        'product-details-container'
    ).innerHTML =
        '<p>Product not found.</p>';

} else {

    loadProduct();
}


function loadProduct() {

    fetch(`/api/products/${productId}`)

        .then(response => {

            if (!response.ok) {
                throw new Error(
                    'Unable to load product'
                );
            }

            return response.json();
        })

        .then(product => {

            displayProduct(product);

            recordViewInteraction(product.id);

        })

        .catch(error => {

            console.error(
                'Product loading error:',
                error
            );

            document.getElementById(
                'product-details-container'
            ).innerHTML =
                '<p>Unable to load product.</p>';
        });
}


function displayProduct(product) {

    const container =
        document.getElementById(
            'product-details-container'
        );

    container.innerHTML = `
        <img
            src="${productImages[product.id]}"
            alt="${product.name}"
            class="product-detail-image"
        />

        <div class="product-details-card">

            <p class="eyebrow">
                PRODUCT DETAILS
            </p>

            <h2>${product.name}</h2>

            <p class="product-details-price">
                $${Number(product.price).toFixed(2)}
            </p>

            ${
        product.category
            ? `<p>
                        Category:
                        ${product.category.name}
                       </p>`
            : ''
    }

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


function recordViewInteraction(productId) {

    fetch(
        `/api/interactions?userId=${userId}&productId=${productId}&type=VIEW`,
        {
            method: 'POST'
        }
    )
        .then(response => {

            if (response.ok) {

                console.log(
                    'VIEW interaction recorded.'
                );

            } else {

                console.warn(
                    'VIEW interaction tracking failed.'
                );
            }
        })
        .catch(error => {

            console.warn(
                'VIEW tracking error:',
                error
            );
        });
}


async function addProductToCart(productId) {

    try {

        const cartResponse = await fetch(
            `/api/cart/add?userId=${userId}&productId=${productId}&quantity=1`,
            {
                method: 'POST'
            }
        );

        if (!cartResponse.ok) {
            throw new Error(
                `Cart API failed: ${cartResponse.status}`
            );
        }

        try {

            await fetch(
                `/api/interactions?userId=${userId}&productId=${productId}&type=CART`,
                {
                    method: 'POST'
                }
            );

        } catch (trackingError) {

            console.warn(
                'CART tracking failed:',
                trackingError
            );
        }

        alert('Product added to cart!');

    } catch (error) {

        console.error(
            'Add to cart error:',
            error
        );

        alert(
            'Unable to add product to cart.'
        );
    }
}