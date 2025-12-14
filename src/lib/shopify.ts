interface LineItem {
    title: string;
    quantity: number;
    price: string;
    properties?: Array<{ name: string; value: string }>;
}

export async function createCheckoutSession(items: LineItem[]) {
    // POST to local proxy, which forwards to Shopify Admin API
    const response = await fetch("/api/shopify/2024-01/draft_orders.json", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            // Auth header is injected by Vite proxy
        },
        body: JSON.stringify({
            draft_order: {
                line_items: items,
                use_customer_default_address: true,
            },
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        console.error("Shopify Draft Order Error:", errorData);
        throw new Error("Failed to create checkout session");
    }

    const data = await response.json();
    return data.draft_order.invoice_url;
}
