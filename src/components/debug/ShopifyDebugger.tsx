
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Copy } from "lucide-react";

interface ShopifyProduct {
    id: string;
    title: string;
    variants: {
        edges: Array<{
            node: {
                id: string;
                title: string;
            };
        }>;
    };
}

export const ShopifyDebugger = () => {
    const [products, setProducts] = useState<ShopifyProduct[]>([]);
    const [loading, setLoading] = useState(false);
    const [visible, setVisible] = useState(false);

    const fetchProducts = async () => {
        setLoading(true);
        const domain = import.meta.env.VITE_SHOPIFY_DOMAIN;
        const storefrontAccessToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

        const query = `
      {
        products(first: 20) {
          edges {
            node {
              id
              title
              variants(first: 10) {
                edges {
                  node {
                    id
                    title
                  }
                }
              }
            }
          }
        }
      }
    `;

        try {
            const response = await fetch(`https://${domain}/api/2024-01/graphql.json`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
                },
                body: JSON.stringify({ query }),
            });

            const { data } = await response.json();
            const fetchedProducts = data.products.edges.map((edge: any) => edge.node);
            setProducts(fetchedProducts);
            setVisible(true);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch products");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied ID to clipboard");
    };

    return (
        <div className="fixed bottom-4 left-4 z-[100]">
            {!visible ? (
                <Button onClick={fetchProducts} disabled={loading} variant="secondary" size="sm">
                    {loading ? "Loading..." : "Debug: Show Shopify IDs"}
                </Button>
            ) : (
                <div className="bg-white p-4 rounded-lg shadow-2xl border border-gray-200 w-[400px] max-h-[500px] flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold">Shopify Products & GIDs</h3>
                        <Button variant="ghost" size="sm" onClick={() => setVisible(false)}>Close</Button>
                    </div>
                    <div className="overflow-y-auto flex-1 space-y-4">
                        {products.map((product) => (
                            <div key={product.id} className="border-b pb-2">
                                <p className="font-semibold text-sm">{product.title}</p>
                                <div className="ml-2 space-y-1 mt-1">
                                    {product.variants.edges.map(({ node: variant }) => (
                                        <div key={variant.id} className="flex justify-between items-center text-xs bg-gray-50 p-1 rounded">
                                            <span>{variant.title}</span>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-[10px] text-gray-500 truncate max-w-[100px]">{variant.id}</span>
                                                <button onClick={() => copyToClipboard(variant.id)} className="hover:text-blue-600">
                                                    <Copy className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
