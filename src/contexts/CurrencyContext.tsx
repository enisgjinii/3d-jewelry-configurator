import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

interface CurrencyContextType {
  currency: string;
  symbol: string;
  rate: number;
  isLoading: boolean;
  formatPrice: (priceInGBP: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(
  undefined,
);

// ExConvert API Key from user
const EXCONVERT_API_KEY = "7ac9d0d8-2c2a1729-0a51382b-b85cd112";

const CURRENCY_SYMBOLS: Record<string, string> = {
  GBP: "£",
  USD: "$",
  EUR: "€",
  JPY: "¥",
  AUD: "A$",
  CAD: "C$",
  CHF: "CHF",
  CNY: "¥",
  SEK: "kr",
  NZD: "NZ$",
};

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrency] = useState("GBP");
  const [rate, setRate] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initCurrency = async () => {
      try {
        console.log("Detecting currency automatically...");
        setIsLoading(true);
        
        // Detect User's Currency via IP
        const ipRes = await fetch("https://ipapi.co/json/");
        if (!ipRes.ok) {
          throw new Error(`IP API request failed: ${ipRes.status}`);
        }
        
        const ipData = await ipRes.json();
        console.log("IP Data:", ipData);
        
        // Validate the response has currency field
        if (!ipData.currency || typeof ipData.currency !== 'string') {
          console.warn("Invalid currency data from IP API, using default GBP");
          setCurrency("GBP");
          setRate(1);
          setIsLoading(false);
          return;
        }
        
        const detectedCurrency = ipData.currency.toUpperCase();
        console.log("Detected Currency:", detectedCurrency);

        if (detectedCurrency === "GBP") {
          setIsLoading(false);
          return;
        }

        // Check if we support the detected currency
        if (!CURRENCY_SYMBOLS[detectedCurrency]) {
          console.warn(`Currency ${detectedCurrency} not supported, using default GBP`);
          setCurrency("GBP");
          setRate(1);
          setIsLoading(false);
          return;
        }

        // Fetch Exchange Rate if not GBP
        setCurrency(detectedCurrency);
        const exRes = await fetch(
          `https://api.exconvert.com/fetchOne?access_key=${EXCONVERT_API_KEY}&from=GBP&to=${detectedCurrency}`,
        );
        
        if (!exRes.ok) {
          throw new Error(`Exchange API request failed: ${exRes.status}`);
        }
        
        const exData = await exRes.json();
        console.log("Exchange Data:", exData);

        if (exData.result && exData.result[detectedCurrency]) {
          setRate(exData.result[detectedCurrency]);
        } else {
          console.warn("Invalid exchange rate data, using default rate of 1");
          setRate(1);
        }
      } catch (error) {
        console.error("Failed to initialize currency:", error);
        // Fallback to GBP on error
        setCurrency("GBP");
        setRate(1);
      } finally {
        setIsLoading(false);
      }
    };

    initCurrency();
  }, []);

  const formatPrice = (priceInGBP: number) => {
    const converted = priceInGBP * rate;
    const symbol = CURRENCY_SYMBOLS[currency] || `${currency} `;

    return `${symbol}${converted.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        symbol: CURRENCY_SYMBOLS[currency] || currency,
        rate,
        isLoading,
        formatPrice,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};
