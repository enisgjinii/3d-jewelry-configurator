
interface LineItem {
    title: string;
    quantity: number;
    price: string;
    properties?: Array<{ name: string; value: string }>;
}

export async function createCheckoutSession(items: LineItem[]) {
    const domain = process.env.SHOPIFY_DOMAIN;
    const accessToken = process.env.SHOPIFY_ACCESS_TOKEN;

    if (!domain || !accessToken) {
        throw new Error("Shopify configuration missing");
    }

    const response = await fetch(`https://${domain}/admin/api/2024-01/draft_orders.json`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Shopify-Access-Token": accessToken,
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
