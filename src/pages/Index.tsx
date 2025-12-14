import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { ConfiguratorPage } from "@/components/configurator/ConfiguratorPage";
import { ShopifyDebugger } from "@/components/debug/ShopifyDebugger";

const Index = () => {
  return (
    <CurrencyProvider>
      <ConfiguratorPage />
      <ShopifyDebugger />
    </CurrencyProvider>
  );
};

export default Index;
