import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { ConfiguratorPage } from "@/components/configurator/ConfiguratorPage";


const Index = () => {
  return (
    <CurrencyProvider>
      <ConfiguratorPage />

    </CurrencyProvider>
  );
};

export default Index;
