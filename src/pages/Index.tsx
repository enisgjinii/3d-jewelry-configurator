import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { ConfiguratorPage } from "@/components/configurator/ConfiguratorPage";


interface IndexProps {
  defaultView?: "2d" | "3d";
}

const Index = ({ defaultView = "3d" }: IndexProps) => {
  return (
    <CurrencyProvider>
      <ConfiguratorPage defaultView={defaultView} />
    </CurrencyProvider>
  );
};

export default Index;
