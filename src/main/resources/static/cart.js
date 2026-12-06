// ========================================
// SMARTCART CART PAGE
// ========================================

let currentCartItems = [];


// ========================================
// GET LOGGED-IN USER
// ========================================

function getCartUser() {

    const storedUser =
        localStorage.getItem(
            "smartcartUser"
        );

    if (!storedUser) {

        window.location.href =
            "/login.html";

        return null;
    }


    try {

        return JSON.parse(
            storedUser
        );

    } catch (error) {

        console.error(
            "Unable to read user:",
            error
        );

        localStorage.removeItem(
            "smartcartUser"
        );

        window.location.href =
            "/login.html";

        return null;
    }
}


const cartUser =
    getCartUser();


// ========================================
// LOAD CART
// ========================================

async function loadCart() {

    if (!cartUser || !cartUser.id) {
        return;
    }


    try {

        const response =
            await fetch(
                `/api/cart/${cartUser.id}`,
                {
                    cache: "no-store"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load cart"
            );
        }


        const cartItems =
            await response.json();


        currentCartItems =
            cartItems;


        const container =
            document.getElementById(
                "cart-container"
            );


        const totalElement =
            document.getElementById(
                "cart-total"
            );


        container.innerHTML = "";


        let total = 0;


        // EMPTY CART

        if (
            !Array.isArray(cartItems) ||
            cartItems.length === 0
        ) {

            container.innerHTML = `

                <div class="empty-cart">

                    <h3>
                        Your cart is empty.
                    </h3>

                    <p>
                        Browse products and add
                        something you like.
                    </p>

                </div>
            `;


            if (totalElement) {

                totalElement.textContent =
                    "0.00";
            }

            return;
        }


        // DISPLAY ITEMS

        cartItems.forEach(
            item => {

                const product =
                    item.product;


                const lineTotal =
                    Number(product.price) *
                    Number(item.quantity);


                total +=
                    lineTotal;


                const itemDiv =
                    document.createElement(
                        "div"
                    );


                itemDiv.className =
                    "cart-item";


                itemDiv.innerHTML = `

                    <img
                        src="${product.imageUrl}"
                        alt="${product.name}"
                        class="cart-product-image"
                    />


                    <div class="cart-item-details">

                        <h3>
                            ${product.name}
                        </h3>


                        <p>
                            Price:
                            $${Number(
                    product.price
                ).toFixed(2)}
                        </p>


                        <div class="quantity-controls">

                            <button
                                class="quantity-btn"
                                onclick="changeQuantity(
                                    ${product.id},
                                    ${item.quantity - 1}
                                )"
                            >
                                −
                            </button>


                            <span class="quantity-value">

                                ${item.quantity}

                            </span>


                            <button
                                class="quantity-btn"
                                onclick="changeQuantity(
                                    ${product.id},
                                    ${item.quantity + 1}
                                )"
                            >
                                +
                            </button>

                        </div>


                        <p>
                            Subtotal:
                            $${lineTotal.toFixed(2)}
                        </p>


                        <button
                            class="remove-cart-btn"
                            onclick="removeFromCart(
                                ${product.id}
                            )"
                        >
                            Remove
                        </button>

                    </div>
                `;


                container.appendChild(
                    itemDiv
                );
            }
        );


        if (totalElement) {

            totalElement.textContent =
                total.toFixed(2);
        }


    } catch (error) {

        console.error(
            "Cart loading error:",
            error
        );


        const container =
            document.getElementById(
                "cart-container"
            );


        if (container) {

            container.innerHTML =
                "<p>Unable to load cart.</p>";
        }
    }
}


// ========================================
// CHANGE QUANTITY
// ========================================

async function changeQuantity(
    productId,
    newQuantity
) {

    if (!cartUser) {
        return;
    }


    if (newQuantity <= 0) {

        await removeFromCart(
            productId
        );

        return;
    }


    try {

        const response =
            await fetch(

                `/api/cart/update` +
                `?userId=${cartUser.id}` +
                `&productId=${productId}` +
                `&quantity=${newQuantity}`,

                {
                    method: "PUT"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to update quantity"
            );
        }


        await loadCart();


    } catch (error) {

        console.error(
            "Quantity update error:",
            error
        );
    }
}


// ========================================
// REMOVE ITEM
// ========================================

async function removeFromCart(
    productId
) {

    if (!cartUser) {
        return;
    }


    try {

        const response =
            await fetch(

                `/api/cart/remove` +
                `?userId=${cartUser.id}` +
                `&productId=${productId}`,

                {
                    method: "DELETE"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to remove product"
            );
        }


        await loadCart();


    } catch (error) {

        console.error(
            "Remove product error:",
            error
        );
    }
}


// ========================================
// PURCHASE TRACKING
// ========================================

async function recordPurchaseInteraction(
    productId
) {

    if (!cartUser) {
        return;
    }


    try {

        await fetch(

            `/api/interactions` +
            `?userId=${cartUser.id}` +
            `&productId=${productId}` +
            `&type=PURCHASE`,

            {
                method: "POST"
            }
        );


    } catch (error) {

        console.warn(
            "PURCHASE tracking failed:",
            error
        );
    }
}


// ========================================
// CHECKOUT
// ========================================

async function checkout() {

    if (!cartUser) {

        window.location.href =
            "/login.html";

        return;
    }


    if (
        !currentCartItems ||
        currentCartItems.length === 0
    ) {

        alert(
            "Your cart is empty."
        );

        return;
    }


    try {

        const purchasedItems =
            [...currentCartItems];


        const response =
            await fetch(

                `/api/orders/place` +
                `?userId=${cartUser.id}`,

                {
                    method: "POST"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to place order"
            );
        }


        const order =
            await response.json();


        // PURCHASE interactions

        for (
            const item of purchasedItems
            ) {

            if (item.product) {

                await recordPurchaseInteraction(
                    item.product.id
                );
            }
        }


        alert(

            `Order placed successfully!\n` +
            `Order ID: ${order.id}\n` +
            `Total: $${Number(
                order.totalAmount
            ).toFixed(2)}`
        );


        await loadCart();


    } catch (error) {

        console.error(
            "Checkout error:",
            error
        );


        alert(
            "Unable to place order."
        );
    }
}


// ========================================
// START CART
// ========================================

if (cartUser) {

    loadCart();
}