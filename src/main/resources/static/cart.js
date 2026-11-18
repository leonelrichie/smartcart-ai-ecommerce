const userId = 1;

fetch(`/api/cart/${userId}`)
    .then(response => response.json())
    .then(cartItems => {

        const container =
            document.getElementById('cart-container');

        const totalElement =
            document.getElementById('cart-total');

        container.innerHTML = '';

        let total = 0;

        if (cartItems.length === 0) {

            container.innerHTML =
                '<p>Your cart is empty.</p>';

            totalElement.textContent = '0.00';

            return;
        }

        cartItems.forEach(item => {

            const product = item.product;

            const lineTotal =
                product.price * item.quantity;

            total += lineTotal;

            const itemDiv =
                document.createElement('div');

            itemDiv.className = 'cart-item';

            itemDiv.innerHTML = `
                <h3>${product.name}</h3>

                <p>
                    Price:
                    $${product.price.toFixed(2)}
                </p>

                <p>
                    Quantity:
                    ${item.quantity}
                </p>

                <p>
                    Subtotal:
                    $${lineTotal.toFixed(2)}
                </p>
            `;

            container.appendChild(itemDiv);
        });

        totalElement.textContent =
            total.toFixed(2);

    })
    .catch(error => {

        console.error(
            'Error loading cart:',
            error
        );

    });
document.getElementById('checkout-button')
    .addEventListener('click', function () {

        // First load the current cart items
        fetch(`/api/cart/${userId}`)
            .then(response => response.json())

            .then(cartItems => {

                if (!Array.isArray(cartItems) || cartItems.length === 0) {
                    alert('Your cart is empty.');
                    return;
                }

                // Save product IDs before checkout clears the cart
                const purchasedProductIds =
                    cartItems.map(item => item.product.id);

                // Place the order
                return fetch(
                    `/api/orders/place?userId=${userId}`,
                    {
                        method: 'POST'
                    }
                )
                    .then(response => {

                        if (!response.ok) {
                            throw new Error('Checkout failed');
                        }

                        return response.json();
                    })
                    .then(order => {

                        // Record PURCHASE interactions
                        const interactionRequests =
                            purchasedProductIds.map(productId => {

                                return fetch(
                                    `/api/interactions?userId=${userId}&productId=${productId}&type=PURCHASE`,
                                    {
                                        method: 'POST'
                                    }
                                );
                            });

                        return Promise.all(interactionRequests)
                            .then(() => order);
                    });
            })

            .then(order => {

                if (!order) {
                    return;
                }

                alert(
                    `Order placed successfully!\n` +
                    `Order ID: ${order.id}\n` +
                    `Total: $${order.totalAmount.toFixed(2)}`
                );

                window.location.href = '/orders.html';
            })

            .catch(error => {

                console.error(
                    'Checkout error:',
                    error
                );

                alert('Checkout failed.');
            });
    });