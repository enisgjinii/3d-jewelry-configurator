import { useState, useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { TabSelector } from "./TabSelector";
import { ProductGrid } from "./ProductGrid";
import { BraceletPreview } from "./BraceletPreview";
import { BraceletPreview3D } from "./BraceletPreview3D";
import { WristSizeSelector } from "./WristSizeSelector";
import { Charm, Bead, WristSize } from "@/types/configurator";
import { KOMPSOS_CHARM, BASE_PRICE } from "@/data/products";
import {
  RotateCcw,
  ShoppingBag,
  Box,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const DEFAULT_MAX_ITEMS = 12;

import { useCurrency } from "@/contexts/CurrencyContext";

import { createCheckoutSession } from "@/lib/shopify";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";
import { Preview3DProvider } from "./Charm3DThumbnail";
import { CharmDebugger, DebugOverride } from "./CharmDebugger";

interface ConfiguratorPageProps {
  defaultView?: "2d" | "3d";
}

export const ConfiguratorPage = ({ defaultView = "3d" }: ConfiguratorPageProps) => {
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  const location = useLocation();

  // Initialize state from location.state if available, otherwise defaults
  const [activeTab, setActiveTab] = useState<"charms" | "beads">("charms");
  const [isPriceCollapsed, setIsPriceCollapsed] = useState(true);
  const [selectedItems, setSelectedItems] = useState<(Charm | Bead)[]>(
    location.state?.selectedItems || [],
  );
  const [selectedWristSize, setSelectedWristSize] = useState<WristSize | null>(
    location.state?.selectedWristSize || null,
  );
  const [loading, setLoading] = useState(false);

  // Debugger State
  const [debugSelectedCharmId, setDebugSelectedCharmId] = useState<string | null>(null);
  const [debugOverrides, setDebugOverrides] = useState<Record<string, DebugOverride>>({});

  const handleUpdateOverride = (id: string, override: DebugOverride) => {
    setDebugOverrides((prev) => ({
      ...prev,
      [id]: override,
    }));
  };

  // Set initial view based on prop
  const [is3DView, setIs3DView] = useState(defaultView === "3d");

  const toggleView = useCallback((is3d: boolean) => {
    setIs3DView(is3d);
    // Navigate to the appropriate route while preserving state
    const targetPath = is3d ? "/models" : "/design";
    navigate(targetPath, {
      state: {
        selectedItems,
        selectedWristSize,
      },
      replace: true, // Use replace to avoid cluttered history when toggling
    });
  }, [navigate, selectedItems, selectedWristSize]);

  const maxItems = selectedWristSize?.maxSlots || DEFAULT_MAX_ITEMS;
  const totalItems = selectedItems.length;

  // Derived arrays for backward compatibility if needed, or for tab filtering
  const selectedCharms = selectedItems.filter(
    (i): i is Charm => (i as Charm).category !== undefined,
  );
  const selectedBeads = selectedItems.filter((i): i is Bead => (i as Bead).type !== undefined);

  const handleAddItem = useCallback((item: Charm | Bead) => {
    setSelectedItems(prev => {
      if (prev.length < maxItems) {
        return [...prev, item];
      }
      return prev;
    });
  }, [maxItems]);

  // Truncate items if wrist size changes to smaller limit
  // This ensures the bracelet doesn't have more items than the new size allows
  // The user items are removed from the end.
  const prevMaxItemsRef = useRef(maxItems);
  
  useEffect(() => {
    if (maxItems !== prevMaxItemsRef.current) {
      prevMaxItemsRef.current = maxItems;
      if (selectedItems.length > maxItems) {
        setSelectedItems(prev => prev.slice(0, maxItems));
      }
    }
  }, [maxItems, selectedItems.length]);

  const handleRemoveItem = useCallback((item: Charm | Bead) => {
    setSelectedItems(prev => {
      // Remove last instance of this item ID
      let index = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].id === item.id) {
          index = i;
          break;
        }
      }
      if (index !== -1) {
        return prev.filter((_, i) => i !== index);
      }
      return prev;
    });
  }, []);

  const handleRemoveByIndex = useCallback((index: number) => {
    setSelectedItems(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleReorderItems = useCallback((newOrder: (Charm | Bead)[]) => {
    setSelectedItems(newOrder);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedItems([]);
    setSelectedWristSize(null);
  }, []);

  // Calculate total price
  const totalPrice =
    BASE_PRICE + selectedItems.reduce((sum, item) => sum + (item.salePrice || item.price), 0);

  const isComplete = selectedWristSize !== null && totalItems === maxItems;

  const handleCheckout = async () => {
    if (!selectedWristSize) return;

    setLoading(true);
    try {
      const baseVariantId = selectedWristSize.shopifyVariantId;

      if (!baseVariantId || !baseVariantId.startsWith("gid://")) {
        throw new Error(
          "Base Bracelet ID is missing or invalid in products.ts. Please use the Debugger to update it.",
        );
      }

      // 1. Prepare Base Item Attributes
      const baseAttributes = [
        { key: "Type", value: "Base Bracelet" },
        {
          key: "Size",
          value: `${selectedWristSize.label} (${selectedWristSize.cm}cm)`,
        },
      ];

      // 2. Identify "Virtual" items (Charms/Beads without Shopify IDs)
      // We need to list ALL items in order, including Kompsos.
      // Kompsos is implicit in visual but explicit in list.
      const orderedItems = [KOMPSOS_CHARM, ...selectedItems];

      orderedItems.forEach((item, index) => {
        // Kompsos doesn't have category in same way or we treat it special?
        // It has category 'symbols'.
        // We just want "Item 1: Kompsos", "Item 2: ..."

        const label = `Item ${index + 1}`;
        // Or "Charm 1", "Bead 2"?
        // Simpler: "Position 1", "Position 2".

        // User requested "Left to right".
        // Visual: Kompsos(0) -> Left (1) -> ...
        // So this order [Kompsos, ...selectedItems] IS the correct order.

        baseAttributes.push({
          key: `Pos ${index + 1}`,
          value: `${item.name} (${(item as Charm).category || "Standard"})`,
        });
      });

      // Legacy "Virtual Items" if we rely on that?
      // The previous code only added virtual items to attributes.
      // Now we add ALL positions to attributes for clarity?
      // Or do we only add non-Shopify items?
      // If we mix, we risk confusion.
      // Best to add a full "Configuration" list in attributes for the Base Bracelet.

      // 3. Construct Line Items
      const items = [
        {
          merchandiseId: baseVariantId,
          quantity: 1,
          attributes: baseAttributes,
        },
        ...selectedItems
          .filter((i) => i.shopifyVariantId)
          .map((item) => ({
            merchandiseId: item.shopifyVariantId!,
            quantity: 1,
            attributes: [
              {
                key: (item as Charm).category ? "Category" : "Type",
                value: (item as Charm).category || (item as Bead).type,
              },
            ],
          })),
      ];

      const checkoutUrl = await createCheckoutSession(items);
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Failed to initiate checkout";
      toast.error(message);
      setLoading(false);
    }
  };

  return (
    <Preview3DProvider>
      <div className="min-h-screen bg-[#f8f5f0]">
        {/* Main Content */}
        <main className="container mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-4 md:py-8">
          <div className="flex flex-col lg:grid lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
            {/* Left Column - Bracelet Preview */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="order-1"
            >
              <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 shadow-lg sm:shadow-xl lg:sticky lg:top-8">
                {/* 3D/2D Toggle */}
                <div className="flex justify-end mb-3 sm:mb-4">
                  <div className="flex bg-gray-100 rounded-lg p-0.5 sm:p-1">
                    <Button
                      variant={!is3DView ? "default" : "ghost"}
                      size="sm"
                      onClick={() => toggleView(false)}
                      className={`flex items-center gap-1 text-xs sm:text-sm px-2 sm:px-3 py-1.5 sm:py-2 ${!is3DView ? "bg-[#1a1a4e] text-white" : ""}`}
                    >
                      <ImageIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden xs:inline">2D</span>
                    </Button>
                    <Button
                      variant={is3DView ? "default" : "ghost"}
                      size="sm"
                      onClick={() => toggleView(true)}
                      className={`flex items-center gap-1 text-xs sm:text-sm px-2 sm:px-3 py-1.5 sm:py-2 ${is3DView ? "bg-[#1a1a4e] text-white" : ""}`}
                    >
                      <Box className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden xs:inline">3D</span>
                    </Button>
                  </div>
                </div>

                {is3DView ? (
                  <BraceletPreview3D
                    items={selectedItems}
                    wristSize={selectedWristSize}
                    maxSlots={maxItems}
                    debugOverrides={debugOverrides}
                  />
                ) : (
                  <BraceletPreview
                    items={selectedItems}
                    wristSize={selectedWristSize}
                    onRemoveItem={handleRemoveByIndex}
                    onReorderItems={handleReorderItems}
                    maxSlots={maxItems}
                  />
                )}

                {/* Wrist Size Selector */}
                <div className="mt-4 sm:mt-6 md:mt-8 pt-4 sm:pt-6 border-t border-gray-100">
                  <WristSizeSelector selected={selectedWristSize} onSelect={setSelectedWristSize} />
                </div>

                {/* Debugger Tool */}
                <CharmDebugger
                  items={[KOMPSOS_CHARM, ...selectedItems]}
                  selectedCharmId={debugSelectedCharmId}
                  onSelectCharm={setDebugSelectedCharmId}
                  overrides={debugOverrides}
                  onUpdateOverride={handleUpdateOverride}
                />
              </div>
            </motion.div>

            {/* Right Column - Product Selection */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="order-2 space-y-3 sm:space-y-4 md:space-y-6"
            >
              {/* Tab Selector */}
              <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />

              {/* Product Grid */}
              <ProductGrid
                type={activeTab}
                selectedItems={selectedItems}
                onAddItem={handleAddItem}
                onRemoveItem={handleRemoveItem}
                maxItems={maxItems}
                totalSelected={totalItems}
                is3DView={is3DView}
                selectedWristSize={selectedWristSize}
              />
            </motion.div>
          </div>

          {/* Fixed Bottom Bar - Mobile/Tablet */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 safe-area-bottom">
            <div className="px-3 sm:px-4 py-3 sm:py-4">
              <div className="flex items-center justify-between gap-2 sm:gap-4">
                <div className="flex-shrink-0">
                  <p className="text-xs sm:text-sm text-gray-500">Total</p>
                  <p className="text-lg sm:text-2xl font-bold text-[#1a1a4e]">{formatPrice(totalPrice)}</p>
                </div>
                <div className="flex gap-1.5 sm:gap-2 flex-shrink-0">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={handleReset} 
                    className="shrink-0 w-9 h-9 sm:w-10 sm:h-10"
                  >
                    <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Button>
                  <Button
                    className="bg-[#1a1a4e] hover:bg-[#2a2a6e] text-white px-4 sm:px-6 md:px-8 text-sm sm:text-base h-9 sm:h-10"
                    disabled={!isComplete || loading}
                    onClick={handleCheckout}
                  >
                    {loading ? (
                      <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 animate-spin" />
                    ) : (
                      <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
                    )}
                    <span className="hidden xs:inline">Add to Cart</span>
                    <span className="xs:hidden">Add</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Price Summary - Collapsible */}
          <div
            className={`hidden lg:block fixed bottom-8 right-8 bg-white rounded-2xl shadow-2xl z-50 transition-all duration-300 ${isPriceCollapsed ? "p-3 min-w-[120px]" : "p-6 min-w-[300px]"}`}
          >
            {/* Collapse/Expand Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsPriceCollapsed(!isPriceCollapsed)}
              className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white p-0 shadow-lg"
            >
              {isPriceCollapsed ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </Button>

            {isPriceCollapsed ? (
              /* Collapsed View */
              <div className="text-center pt-2">
                <p className="text-xl font-bold text-[#1a1a4e]">{formatPrice(totalPrice)}</p>
                <p className="text-[10px] text-gray-400">Click to expand</p>
              </div>
            ) : (
              /* Expanded View */
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Your Creation</p>
                    <p className="text-3xl font-bold text-[#1a1a4e]">{formatPrice(totalPrice)}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleReset}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </Button>
                </div>
                <div className="space-y-1 text-sm text-gray-500 mb-4">
                  <p>Base: {formatPrice(BASE_PRICE)}</p>
                  {selectedItems.length > 0 && (
                    <p>
                      Items ({selectedItems.length}): {formatPrice(totalPrice - BASE_PRICE)}
                    </p>
                  )}
                </div>
                <Button
                  className="w-full bg-[#1a1a4e] hover:bg-[#2a2a6e] text-white"
                  size="lg"
                  disabled={!isComplete || loading}
                  onClick={handleCheckout}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <ShoppingBag className="w-5 h-5 mr-2" />
                  )}
                  {loading
                    ? "Processing..."
                    : isComplete
                      ? "Add to Cart"
                      : "Complete Your Bracelet"}
                </Button>
                {!isComplete && (
                  <p className="text-xs text-gray-400 text-center mt-2">
                    Select a wrist size and fill your bracelet completely
                  </p>
                )}
              </>
            )}
          </div>
        </main>

        {/* Add padding for fixed bottom bar on mobile */}
        <div className="lg:hidden h-20 sm:h-24" />
      </div>
    </Preview3DProvider>
  );
};
