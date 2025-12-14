/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly SHOPIFY_DOMAIN: string;
    readonly SHOPIFY_ACCESS_TOKEN: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
