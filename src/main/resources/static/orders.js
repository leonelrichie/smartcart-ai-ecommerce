// ========================================
// SMARTCART ORDERS PAGE
// ========================================


// ========================================
// GET LOGGED-IN USER
// ========================================

function getOrdersUser() {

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
            "Unable to read logged-in user:",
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


const ordersUser =
    getOrdersUser();


// ========================================
// LOAD ORDERS
// ========================================

async function loadOrders() {

    if (!ordersUser || !ordersUser.id) {
        return;
    }


    const container =
        document.getElementById(
            "orders-container"
        );


    try {

        const response =
            await fetch(
                `/api/orders/user/${ordersUser.id}`,
                {
                    cache: "no-store"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load orders"
            );
        }


        const orders =
            await response.json();


        container.innerHTML = "";


        // NO ORDERS

        if (
            !Array.isArray(orders) ||
            orders.length === 0
        ) {

            container.innerHTML = `

                <div class="no-orders">

                    <h3>
                        No orders yet
                    </h3>

                    <p>
                        Your completed orders
                        will appear here.
                    </p>

                    <a
                        href="/"
                        class="back-to-products"
                    >
                        Continue Shopping
                    </a>

                </div>
            `;

            return;
        }


        // SHOW NEWEST ORDERS FIRST

        orders
            .slice()
            .reverse()
            .forEach(order => {

                    const card =
                        document.createElement(
                            "div"
                        );

                    card.className =
                        "order-card";


                    let itemsHtml = "";


                    if (
                        Array.isArray(
                            order.items
                        ) &&
                        order.items.length > 0
                    ) {

                        itemsHtml = `

                        <div class="order-items">

                            <strong>
                                Items
                            </strong>

                            ${
                            order.items.map(
                                item => {

                                    const itemTotal =
                                        Number(
                                            item.price
                                        ) *
                                        Number(
                                            item.quantity
                                        );


                                    const imageHtml =
                                        item.product &&
                                        item.product.imageUrl
                                            ? `
                                                    <img
                                                        src="${item.product.imageUrl}"
                                                        alt="${item.product.name}"
                                                        class="order-product-image"
                                                    />
                                                `
                                            : "";


                                    return `

                                            <div class="order-item">

                                                <div class="order-item-left">

                                                    ${imageHtml}

                                                    <div>

                                                        <strong>
                                                            ${
                                        item.product
                                            ? item.product.name
                                            : "Product"
                                    }
                                                        </strong>

                                                        <p>
                                                            Quantity:
                                                            ${item.quantity}
                                                        </p>

                                                        <p>
                                                            Price:
                                                            $${Number(
                                        item.price
                                    ).toFixed(2)}
                                                        </p>

                                                    </div>

                                                </div>


                                                <div class="order-item-total">

                                                    $${itemTotal.toFixed(2)}

                                                </div>

                                            </div>
                                        `;
                                }
                            ).join("")
                        }

                        </div>
                    `;
                    }


                    card.innerHTML = `

                    <div class="order-header">

                        <div>

                            <h3>
                                Order #${order.id}
                            </h3>

                            <p>
                                Status:
                                <strong>
                                    ${order.status}
                                </strong>
                            </p>

                        </div>


                        <p class="order-total">

                            Total:
                            $${Number(
                        order.totalAmount
                    ).toFixed(2)}

                        </p>

                    </div>


                    ${itemsHtml}
                `;


                    container.appendChild(
                        card
                    );
                }
            );


    } catch (error) {

        console.error(
            "Error loading orders:",
            error
        );


        if (container) {

            container.innerHTML = `

                <p>
                    Unable to load orders.
                </p>
            `;
        }
    }
}


// ========================================
// START ORDERS PAGE
// ========================================

if (ordersUser) {

    loadOrders();
}