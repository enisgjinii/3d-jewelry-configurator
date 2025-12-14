import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  define: {
    "process.env.SHOPIFY_DOMAIN": JSON.stringify(process.env.SHOPIFY_DOMAIN),
    "process.env.SHOPIFY_ACCESS_TOKEN": JSON.stringify(process.env.SHOPIFY_ACCESS_TOKEN),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
