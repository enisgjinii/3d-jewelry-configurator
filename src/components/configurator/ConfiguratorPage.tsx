import { useState } from "react";
import { motion } from "framer-motion";
import { TabSelector } from "./TabSelector";
import { ProductGrid } from "./ProductGrid";
import { BraceletPreview } from "./BraceletPreview";
import { WristSizeSelector } from "./WristSizeSelector";
import { Charm, Bead, WristSize } from "@/types/configurator";
import { BASE_PRICE } from "@/data/products";
import { RotateCcw, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_ITEMS = 12;

import { useCurrency } from "@/contexts/CurrencyContext";

import { createCheckoutSession } from "@/lib/shopify";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const ConfiguratorPage = () => {
  const { formatPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState<"charms" | "beads">("charms");
  const [selectedCharms, setSelectedCharms] = useState<Charm[]>([]);
  const [selectedBeads, setSelectedBeads] = useState<Bead[]>([]);
  const [selectedWristSize, setSelectedWristSize] = useState<WristSize | null>(
    null,
  );
  const [loading, setLoading] = useState(false);

  const totalItems = selectedCharms.length + selectedBeads.length;

  const handleAddCharm = (charm: Charm) => {
    if (totalItems < MAX_ITEMS) {
      setSelectedCharms([...selectedCharms, charm]);
    }
  };

  const handleRemoveCharm = (index: number) => {
    setSelectedCharms(selectedCharms.filter((_, i) => i !== index));
  };

  const handleAddBead = (bead: Bead) => {
    if (totalItems < MAX_ITEMS) {
      setSelectedBeads([...selectedBeads, bead]);
    }
  };

  const handleRemoveBead = (index: number) => {
    setSelectedBeads(selectedBeads.filter((_, i) => i !== index));
  };

  const handleAddItem = (item: Charm | Bead) => {
    if (activeTab === "charms") {
      handleAddCharm(item as Charm);
    } else {
      handleAddBead(item as Bead);
    }
  };

  const handleRemoveItem = (item: Charm | Bead) => {
    if (activeTab === "charms") {
      const index = selectedCharms.findIndex((c) => c.id === item.id);
      if (index !== -1) handleRemoveCharm(index);
    } else {
      const index = selectedBeads.findIndex((b) => b.id === item.id);
      if (index !== -1) handleRemoveBead(index);
    }
  };

  const handleReset = () => {
    setSelectedCharms([]);
    setSelectedBeads([]);
    setSelectedWristSize(null);
  };

  // Calculate total price
  const charmsPrice = selectedCharms.reduce(
    (sum, charm) => sum + (charm.salePrice || charm.price),
    0,
  );
  const beadsPrice = selectedBeads.reduce(
    (sum, bead) => sum + (bead.salePrice || bead.price),
    0,
  );
  const totalPrice = BASE_PRICE + charmsPrice + beadsPrice;

  const isComplete = selectedWristSize !== null && totalItems > 0;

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
      // These will be added as text attributes to the Base Bracelet (FREE)
      const virtualCharms = selectedCharms.filter((c) => !c.shopifyVariantId);
      const virtualBeads = selectedBeads.filter((b) => !b.shopifyVariantId);

      virtualCharms.forEach((charm, index) => {
        baseAttributes.push({
          key: `Charm ${index + 1}`,
          value: `${charm.name} (${charm.color || "Standard"})`,
        });
      });

      virtualBeads.forEach((bead, index) => {
        baseAttributes.push({
          key: `Bead ${index + 1}`,
          value: `${bead.name} (${bead.color || "Standard"})`,
        });
      });

      // 3. Construct Line Items
      const items = [
        // Base Item (with virtual items as attributes)
        {
          merchandiseId: baseVariantId,
          quantity: 1,
          attributes: baseAttributes,
        },
        // Real Items (Charms/Beads WITH Shopify IDs)
        ...selectedCharms
          .filter((c) => c.shopifyVariantId)
          .map((charm) => ({
            merchandiseId: charm.shopifyVariantId!,
            quantity: 1,
            attributes: [{ key: "Category", value: charm.category }],
          })),
        ...selectedBeads
          .filter((b) => b.shopifyVariantId)
          .map((bead) => ({
            merchandiseId: bead.shopifyVariantId!,
            quantity: 1,
            attributes: [{ key: "Type", value: bead.type }],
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
    <div className="min-h-screen bg-[#f8f5f0]">
      {/* Main Content */}
      <main className="container mx-auto px-2 md:px-4 py-4 md:py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Bracelet Preview */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="order-1"
          >
            <div className="bg-white rounded-3xl p-4 md:p-6 shadow-xl sticky top-8">
              <BraceletPreview
                charms={selectedCharms}
                beads={selectedBeads}
                wristSize={selectedWristSize}
                onRemoveCharm={handleRemoveCharm}
                onRemoveBead={handleRemoveBead}
                maxSlots={MAX_ITEMS}
              />

              {/* Wrist Size Selector */}
              <div className="mt-8 pt-6 border-t border-gray-100">
                <WristSizeSelector
                  selected={selectedWristSize}
                  onSelect={setSelectedWristSize}
                />
              </div>
            </div>
          </motion.div>

          {/* Right Column - Product Selection */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="order-2 space-y-6"
          >
            {/* Tab Selector */}
            <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />

            {/* Product Grid */}
            <ProductGrid
              type={activeTab}
              selectedItems={
                activeTab === "charms" ? selectedCharms : selectedBeads
              }
              onAddItem={handleAddItem}
              onRemoveItem={handleRemoveItem}
              maxItems={MAX_ITEMS}
            />
          </motion.div>
        </div>

        {/* Fixed Bottom Bar - Mobile/Tablet */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg z-50">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-2xl font-bold text-[#1a1a4e]">
                {formatPrice(totalPrice)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleReset}
                className="shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button
                className="bg-[#1a1a4e] hover:bg-[#2a2a6e] text-white px-8"
                disabled={!isComplete || loading}
                onClick={handleCheckout}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <ShoppingBag className="w-4 h-4 mr-2" />
                )}
                Add to Cart
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop Price Summary */}
        <div className="hidden lg:block fixed bottom-8 right-8 bg-white rounded-2xl shadow-2xl p-6 z-50 min-w-[300px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-500">Your Creation</p>
              <p className="text-3xl font-bold text-[#1a1a4e]">
                {formatPrice(totalPrice)}
              </p>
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
            {selectedCharms.length > 0 && (
              <p>
                Charms ({selectedCharms.length}): {formatPrice(charmsPrice)}
              </p>
            )}
            {selectedBeads.length > 0 && (
              <p>
                Beads ({selectedBeads.length}): {formatPrice(beadsPrice)}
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
              Select a wrist size and add at least one item
            </p>
          )}
        </div>
      </main>

      {/* Add padding for fixed bottom bar on mobile */}
      <div className="lg:hidden h-24" />
    </div>
  );
};
