
interface CartLineItem {
    merchandiseId: string;
    quantity: number;
    attributes?: { key: string; value: string }[];
}

export async function createCheckoutSession(items: CartLineItem[]) {
    const domain = import.meta.env.VITE_SHOPIFY_DOMAIN;
    const storefrontAccessToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

    if (!domain) {
        console.error("Shopify Domain is missing.");
        throw new Error("Shopify Domain is missing configuration.");
    }
    if (!storefrontAccessToken) {
        console.error("Shopify Storefront Access Token is missing.");
        throw new Error("Shopify Storefront Access Token is missing configuration.");
    }

    const query = `
    mutation cartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          checkoutUrl
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

    // Transform items to CartInput format
    const lines = items.map(item => ({
        merchandiseId: item.merchandiseId,
        quantity: item.quantity,
        attributes: item.attributes || []
    }));

    const response = await fetch(`https://${domain}/api/2024-01/graphql.json`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
        },
        body: JSON.stringify({
            query,
            variables: {
                input: {
                    lines
                }
            }
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        console.error("Shopify Storefront API Error:", errorData);
        throw new Error("Failed to create cart via Storefront API");
    }

    const { data, errors } = await response.json();

    if (errors) {
        console.error("GraphQL Errors:", errors);
        throw new Error(errors[0].message);
    }

    if (data?.cartCreate?.userErrors?.length > 0) {
        console.error("Cart Create User Errors:", data.cartCreate.userErrors);
        throw new Error(data.cartCreate.userErrors[0].message);
    }

    return data.cartCreate.cart.checkoutUrl;
}
