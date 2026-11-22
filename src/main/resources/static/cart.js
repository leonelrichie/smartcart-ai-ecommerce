const userId = 1;

const productImages = {
    1: "/images/gaming-laptop.jpeg",
    2: "/images/gaming-mouse.jpeg",
    3: "/images/gaming-headphones.jpeg",
    4: "/images/wireless-earbuds.jpeg",
    5: "/images/mechanical-keyboard.jpeg"
};

// Keep the latest cart items available for checkout tracking
let currentCartItems = [];


// =====================================================
// LOAD CART
// =====================================================

async function loadCart() {

    try {

        const response = await fetch(
            `/api/cart/${userId}`,
            {
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load cart");
        }

        const cartItems = await response.json();

        currentCartItems = cartItems;

        const container =
            document.getElementById("cart-container");

        const totalElement =
            document.getElementById("cart-total");

        container.innerHTML = "";

        let total = 0;


        // ---------------------------------------------
        // EMPTY CART
        // ---------------------------------------------

        if (!Array.isArray(cartItems) ||
            cartItems.length === 0) {

            container.innerHTML =
                "<p>Your cart is empty.</p>";

            totalElement.textContent = "0.00";

            return;
        }


        // ---------------------------------------------
        // DISPLAY CART ITEMS
        // ---------------------------------------------

        cartItems.forEach(item => {

            const product = item.product;

            const lineTotal =
                Number(product.price) *
                Number(item.quantity);

            total += lineTotal;


            const itemDiv =
                document.createElement("div");

            itemDiv.className = "cart-item";


            itemDiv.innerHTML = `

                <img
                    src="${productImages[product.id]}"
                    alt="${product.name}"
                    class="cart-product-image"
                />

                <div class="cart-item-details">

                    <h3>
                        ${product.name}
                    </h3>

                    <p>
                        Price:
                        $${Number(product.price).toFixed(2)}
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


            container.appendChild(itemDiv);

        });


        // ---------------------------------------------
        // UPDATE TOTAL
        // ---------------------------------------------

        totalElement.textContent =
            total.toFixed(2);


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



// =====================================================
// CHANGE QUANTITY
// =====================================================

async function changeQuantity(
    productId,
    newQuantity
) {

    try {

        // If quantity becomes zero,
        // remove the item completely
        if (newQuantity <= 0) {

            await removeFromCart(productId);

            return;
        }


        const response = await fetch(

            `/api/cart/update?userId=${userId}` +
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


        // IMPORTANT:
        // wait for fresh cart data before continuing
        await loadCart();


    } catch (error) {

        console.error(
            "Quantity update error:",
            error
        );
    }
}



// =====================================================
// REMOVE PRODUCT
// =====================================================

async function removeFromCart(productId) {

    try {

        const response = await fetch(

            `/api/cart/remove?userId=${userId}` +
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


        // Reload cart immediately
        await loadCart();


    } catch (error) {

        console.error(
            "Remove product error:",
            error
        );
    }
}



// =====================================================
// RECORD PURCHASE INTERACTION
// =====================================================

async function recordPurchaseInteraction(
    productId
) {

    try {

        await fetch(

            `/api/interactions` +
            `?userId=${userId}` +
            `&productId=${productId}` +
            `&type=PURCHASE`,

            {
                method: "POST"
            }
        );

    } catch (error) {

        console.warn(
            "Purchase interaction tracking failed:",
            error
        );
    }
}



// =====================================================
// CHECKOUT
// =====================================================

async function checkout() {

    try {

        if (!currentCartItems ||
            currentCartItems.length === 0) {

            alert("Your cart is empty.");

            return;
        }


        // Save items before backend clears cart
        const purchasedItems =
            [...currentCartItems];


        const response = await fetch(
            `/api/orders/place?userId=${userId}`,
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


        // ---------------------------------------------
        // RECORD PURCHASE EVENTS
        // ---------------------------------------------

        for (const item of purchasedItems) {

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


        // Cart was cleared by backend.
        // Reload immediately.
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



// =====================================================
// INITIAL PAGE LOAD
// =====================================================

loadCart();