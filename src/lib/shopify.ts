
interface LineItem {
    title: string;
    quantity: number;
    price: string;
    properties?: Array<{ name: string; value: string }>;
}

export async function createCheckoutSession(items: LineItem[]) {
    const domain = import.meta.env.VITE_SHOPIFY_DOMAIN;
    const accessToken = import.meta.env.VITE_SHOPIFY_ACCESS_TOKEN;

    if (!domain) {
        console.error("Shopify Domain is missing. Checked: import.meta.env.VITE_SHOPIFY_DOMAIN");
        throw new Error("Shopify Domain is missing in configuration");
    }
    if (!accessToken) {
        console.error("Shopify Access Token is missing. Checked: import.meta.env.VITE_SHOPIFY_ACCESS_TOKEN");
        throw new Error("Shopify Access Token is missing in configuration");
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
