const userId = 1;

fetch(`/api/orders/user/${userId}`)

    .then(response => {

        if (!response.ok) {
            throw new Error('Unable to load orders');
        }

        return response.json();
    })

    .then(orders => {

        const container =
            document.getElementById('orders-container');

        container.innerHTML = '';

        if (!Array.isArray(orders) || orders.length === 0) {

            container.innerHTML =
                '<p>No orders found yet.</p>';

            return;
        }

        orders.forEach(order => {

            const card =
                document.createElement('div');

            card.className = 'order-card';

            let itemsHtml = '';

            if (
                Array.isArray(order.items) &&
                order.items.length > 0
            ) {

                itemsHtml = `
                    <div class="order-items">

                        <strong>Items</strong>

                        ${order.items.map(item => {

                    const itemTotal =
                        Number(item.price) *
                        Number(item.quantity);

                    return `
                                <div class="order-item">

                                    <div>
                                        <strong>
                                            ${item.product.name}
                                        </strong>

                                        <p>
                                            Quantity:
                                            ${item.quantity}
                                        </p>
                                    </div>

                                    <div>
                                        $${itemTotal.toFixed(2)}
                                    </div>

                                </div>
                            `;

                }).join('')}

                    </div>
                `;
            }

            card.innerHTML = `

                <h3>
                    Order #${order.id}
                </h3>

                <p>
                    Status:
                    <strong>
                        ${order.status}
                    </strong>
                </p>

                <p class="order-total">
                    Total:
                    $${Number(order.totalAmount).toFixed(2)}
                </p>

                ${itemsHtml}
            `;

            container.appendChild(card);
        });

    })

    .catch(error => {

        console.error(
            'Error loading orders:',
            error
        );

        document.getElementById(
            'orders-container'
        ).innerHTML =
            '<p>Unable to load orders.</p>';
    });