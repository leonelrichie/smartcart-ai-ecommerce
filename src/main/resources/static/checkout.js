// ========================================
// SMARTCART CHECKOUT
// ========================================

let checkoutUser = null;
let checkoutCartItems = [];


// ========================================
// GET USER
// ========================================

function getCheckoutUser() {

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


// ========================================
// LOAD CART
// ========================================

async function loadCheckoutCart() {

    if (!checkoutUser) {
        return;
    }


    try {

        const response =
            await fetch(
                `/api/cart/${checkoutUser.id}`,
                {
                    cache: "no-store"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load cart"
            );
        }


        checkoutCartItems =
            await response.json();


        if (
            !Array.isArray(
                checkoutCartItems
            ) ||
            checkoutCartItems.length === 0
        ) {

            window.location.href =
                "/cart.html";

            return;
        }


        renderCheckoutSummary();


    } catch (error) {

        console.error(
            "Checkout cart error:",
            error
        );


        const container =
            document.getElementById(
                "checkout-items"
            );


        if (container) {

            container.innerHTML =
                "<p>Unable to load cart.</p>";
        }
    }
}


// ========================================
// RENDER SUMMARY
// ========================================

function renderCheckoutSummary() {

    const container =
        document.getElementById(
            "checkout-items"
        );


    const subtotalElement =
        document.getElementById(
            "checkout-subtotal"
        );


    const totalElement =
        document.getElementById(
            "checkout-total"
        );


    container.innerHTML = "";


    let subtotal = 0;


    checkoutCartItems.forEach(
        item => {

            const product =
                item.product;


            const lineTotal =
                Number(product.price) *
                Number(item.quantity);


            subtotal +=
                lineTotal;


            const itemElement =
                document.createElement(
                    "div"
                );


            itemElement.className =
                "checkout-summary-item";


            itemElement.innerHTML = `

                <img
                    src="${product.imageUrl}"
                    alt="${product.name}"
                >

                <div>

                    <strong>
                        ${product.name}
                    </strong>

                    <p>
                        Qty:
                        ${item.quantity}
                    </p>

                </div>

                <span>
                    $${lineTotal.toFixed(2)}
                </span>

            `;


            container.appendChild(
                itemElement
            );
        }
    );


    subtotalElement.textContent =
        subtotal.toFixed(2);


    totalElement.textContent =
        subtotal.toFixed(2);
}


// ========================================
// PAYMENT METHOD UI
// ========================================

function setupPaymentMethods() {

    const radios =
        document.querySelectorAll(
            'input[name="payment-method"]'
        );


    radios.forEach(
        radio => {

            radio.addEventListener(
                "change",
                updatePaymentFields
            );
        }
    );


    updatePaymentFields();
}


function updatePaymentFields() {

    const selected =
        document.querySelector(
            'input[name="payment-method"]:checked'
        );


    const cardFields =
        document.getElementById(
            "card-fields"
        );


    const paypalMessage =
        document.getElementById(
            "paypal-message"
        );


    const codMessage =
        document.getElementById(
            "cod-message"
        );


    cardFields.classList.add(
        "hidden"
    );

    paypalMessage.classList.add(
        "hidden"
    );

    codMessage.classList.add(
        "hidden"
    );


    if (!selected) {
        return;
    }


    if (
        selected.value === "CARD"
    ) {

        cardFields.classList.remove(
            "hidden"
        );
    }


    if (
        selected.value === "PAYPAL"
    ) {

        paypalMessage.classList.remove(
            "hidden"
        );
    }


    if (
        selected.value === "COD"
    ) {

        codMessage.classList.remove(
            "hidden"
        );
    }
}


// ========================================
// CARD NUMBER FORMATTING
// ========================================

function setupCardFormatting() {

    const cardNumber =
        document.getElementById(
            "card-number"
        );


    const expiry =
        document.getElementById(
            "expiry"
        );


    if (cardNumber) {

        cardNumber.addEventListener(
            "input",
            event => {

                let value =
                    event.target.value
                        .replace(
                            /\D/g,
                            ""
                        )
                        .slice(
                            0,
                            16
                        );


                value =
                    value.replace(
                        /(.{4})/g,
                        "$1 "
                    ).trim();


                event.target.value =
                    value;
            }
        );
    }


    if (expiry) {

        expiry.addEventListener(
            "input",
            event => {

                let value =
                    event.target.value
                        .replace(
                            /\D/g,
                            ""
                        )
                        .slice(
                            0,
                            4
                        );


                if (
                    value.length >= 3
                ) {

                    value =
                        value.slice(
                            0,
                            2
                        ) +
                        "/" +
                        value.slice(
                            2
                        );
                }


                event.target.value =
                    value;
            }
        );
    }
}


// ========================================
// VALIDATE CHECKOUT
// ========================================

function validateCheckout() {

    const method =
        document.querySelector(
            'input[name="payment-method"]:checked'
        );


    if (!method) {

        return {
            valid: false,
            message:
                "Please select a payment method."
        };
    }


    if (
        method.value === "CARD"
    ) {

        const cardName =
            document
                .getElementById(
                    "card-name"
                )
                .value
                .trim();


        const cardNumber =
            document
                .getElementById(
                    "card-number"
                )
                .value
                .replace(
                    /\s/g,
                    ""
                );


        const expiry =
            document
                .getElementById(
                    "expiry"
                )
                .value
                .trim();


        const cvv =
            document
                .getElementById(
                    "cvv"
                )
                .value
                .trim();


        if (!cardName) {

            return {
                valid: false,
                message:
                    "Enter the cardholder name."
            };
        }


        if (
            !/^\d{16}$/.test(
                cardNumber
            )
        ) {

            return {
                valid: false,
                message:
                    "Enter a valid 16-digit demo card number."
            };
        }


        if (
            !/^\d{2}\/\d{2}$/.test(
                expiry
            )
        ) {

            return {
                valid: false,
                message:
                    "Enter expiry as MM/YY."
            };
        }


        if (
            !/^\d{3,4}$/.test(
                cvv
            )
        ) {

            return {
                valid: false,
                message:
                    "Enter a valid CVV."
            };
        }
    }


    return {
        valid: true
    };
}


// ========================================
// PURCHASE INTERACTION
// ========================================

async function recordPurchase(
    productId
) {

    try {

        await fetch(

            `/api/interactions` +
            `?userId=${checkoutUser.id}` +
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
// PLACE ORDER
// ========================================

async function placeOrder(
    event
) {

    event.preventDefault();


    const message =
        document.getElementById(
            "checkout-message"
        );


    const validation =
        validateCheckout();


    if (!validation.valid) {

        message.textContent =
            validation.message;

        message.className =
            "auth-message error";

        return;
    }


    if (
        !checkoutCartItems.length
    ) {

        message.textContent =
            "Your cart is empty.";

        message.className =
            "auth-message error";

        return;
    }


    message.textContent =
        "Processing order...";

    message.className =
        "auth-message";


    try {

        const purchasedItems =
            [...checkoutCartItems];


        const response =
            await fetch(

                `/api/orders/place` +
                `?userId=${checkoutUser.id}`,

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


        for (
            const item of purchasedItems
            ) {

            if (item.product) {

                await recordPurchase(
                    item.product.id
                );
            }
        }


        /*
         * IMPORTANT:
         * We intentionally do NOT save
         * card number, expiry, or CVV.
         */


        sessionStorage.setItem(
            "smartcartLastOrder",
            JSON.stringify({
                id: order.id,
                totalAmount:
                order.totalAmount,
                status:
                order.status
            })
        );


        window.location.href =
            "/order-success.html";


    } catch (error) {

        console.error(
            "Checkout error:",
            error
        );


        message.textContent =
            "Unable to place your order.";

        message.className =
            "auth-message error";
    }
}


// ========================================
// INITIALIZE
// ========================================

function initializeCheckout() {

    checkoutUser =
        getCheckoutUser();


    if (!checkoutUser) {
        return;
    }


    updateAuthHeader();


    setupPaymentMethods();

    setupCardFormatting();


    const form =
        document.getElementById(
            "checkout-form"
        );


    if (form) {

        form.addEventListener(
            "submit",
            placeOrder
        );
    }


    loadCheckoutCart();
}


initializeCheckout();