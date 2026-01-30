import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Charm, Bead, WristSize } from "@/types/configurator";
import { charms, beads, categories, beadTypes } from "@/data/products";
import { cn } from "@/lib/utils";
import { Plus, Minus } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { Charm3DThumbnail } from "./Charm3DThumbnail";

// Helper function to calculate thumbnail size based on width
const calculateThumbnailSize = (width: number) => {
  if (width < 400) return 55;
  if (width < 640) return 65;
  return 80;
};

// Hook for responsive thumbnail sizing - with stable initialization
function useThumbnailSize() {
  const [size, setSize] = useState(() => {
    // Safe SSR-compatible initialization
    if (typeof window !== 'undefined') {
      return calculateThumbnailSize(window.innerWidth);
    }
    return 80;
  });
  
  useEffect(() => {
    const updateSize = () => {
      const newSize = calculateThumbnailSize(window.innerWidth);
      setSize(prev => {
        // Only update if value changed to prevent unnecessary re-renders
        if (prev !== newSize) {
          return newSize;
        }
        return prev;
      });
    };
    
    // Run once on mount to ensure correct initial value
    updateSize();
    
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);
  
  return size;
}

interface ProductGridProps {
  type: "charms" | "beads";
  selectedItems: (Charm | Bead)[];
  onAddItem: (item: Charm | Bead) => void;
  onRemoveItem: (item: Charm | Bead) => void;
  maxItems: number;
  totalSelected: number;
  is3DView?: boolean;
  selectedWristSize: WristSize | null;
}

export const ProductGrid = ({
  type,
  selectedItems,
  onAddItem,
  onRemoveItem,
  maxItems,
  totalSelected,
  is3DView = false,
  selectedWristSize,
}: ProductGridProps) => {
  const { formatPrice } = useCurrency();
  const [sortOption, setSortOption] = useState("price-asc");
  const getEffectivePrice = (item) => item.salePrice ?? item.price;
  const [activeFilter, setActiveFilter] = useState("all");
  const thumbnailSize = useThumbnailSize();

  const items = type === "charms" ? charms : beads;
  const filters = type === "charms" ? categories : beadTypes;

  const isFull = totalSelected >= maxItems;
  const isNearFull = !isFull && totalSelected === maxItems - 1;

  const filteredItems = useMemo(() => {
    let result = items;

    // Filter by category
    if (activeFilter !== "all") {
      result = result.filter((item) => {
        if (type === "charms") {
          return (item as Charm).category === activeFilter;
        }
        return (item as Bead).type === activeFilter;
      });
    }

    // Filter by 3D availability if in 3D view
    if (is3DView) {
      result = result.filter((item) => !!(item as Charm).model3d);
    }

    return result;
  }, [items, activeFilter, type, is3DView]);

  const sortedItems = useMemo(() => {
    const itemsCopy = [...filteredItems];
    switch (sortOption) {
      case "price-asc":
        return itemsCopy.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      case "price-desc":
        return itemsCopy.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      case "name-asc":
        return itemsCopy.sort((a, b) => a.name.localeCompare(b.name));
      case "name-desc":
        return itemsCopy.sort((a, b) => b.name.localeCompare(a.name));
      default:
        return itemsCopy;
    }
  }, [filteredItems, sortOption]);

  const getSelectedCount = (item: Charm | Bead) =>
    selectedItems.filter((i) => i.id === item.id).length;

  const canAdd = totalSelected < maxItems && selectedWristSize !== null;

  const getColorStyle = (color?: string) => {
    const colorMap: Record<string, string> = {
      white: "#FFFFFF",
      green: "#90EE90",
      blue: "#1a1a4e",
      lightblue: "#87CEEB",
      orange: "#FFA500",
      yellow: "#FFD700",
      red: "#FF6B6B",
      purple: "#9370DB",
    };
    return color ? colorMap[color] || "#CCCCCC" : "#CCCCCC";
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Warning message if no wrist size selected */}
      {selectedWristSize === null && (
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-3 sm:p-4 text-center">
          <p className="text-yellow-800 font-medium text-xs sm:text-sm md:text-base">
            Please select your wrist size first before adding charms or beads
          </p>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-2 scrollbar-hide px-1">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => selectedWristSize !== null && setActiveFilter(filter.id)}
            disabled={selectedWristSize === null}
            className={cn(
              "px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-300 flex-shrink-0",
              activeFilter === filter.id
                ? "bg-[#1a1a4e] text-white"
                : selectedWristSize === null
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-gray-300",
            )}
          >
            {filter.name}
          </button>
        ))}
      </div>

      {(isFull || isNearFull) && (
        <div className="text-center text-xs sm:text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2">
          {isFull
            ? "Bracelet is now full – adding more may affect fit"
            : "Almost full – one more charm will fill the bracelet"}
        </div>
      )}
      {/* Sort Options */}
      <div className="flex gap-1.5 sm:gap-2 justify-center mt-2 flex-wrap">
        <button
          onClick={() => selectedWristSize !== null && setSortOption("price-asc")}
          disabled={selectedWristSize === null}
          className={cn(
            "px-2 sm:px-3 py-1 rounded text-xs sm:text-sm",
            sortOption === "price-asc"
              ? "bg-[#1a1a4e] text-white"
              : selectedWristSize === null
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-gray-300",
          )}
        >
          Price ↑
        </button>
        <button
          onClick={() => selectedWristSize !== null && setSortOption("price-desc")}
          disabled={selectedWristSize === null}
          className={cn(
            "px-2 sm:px-3 py-1 rounded text-xs sm:text-sm",
            sortOption === "price-desc"
              ? "bg-[#1a1a4e] text-white"
              : selectedWristSize === null
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-gray-300",
          )}
        >
          Price ↓
        </button>
        <button
          onClick={() => selectedWristSize !== null && setSortOption("name-asc")}
          disabled={selectedWristSize === null}
          className={cn(
            "px-2 sm:px-3 py-1 rounded text-xs sm:text-sm",
            sortOption === "name-asc"
              ? "bg-[#1a1a4e] text-white"
              : selectedWristSize === null
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-gray-300",
          )}
        >
          Name A‑Z
        </button>
        <button
          onClick={() => selectedWristSize !== null && setSortOption("name-desc")}
          disabled={selectedWristSize === null}
          className={cn(
            "px-2 sm:px-3 py-1 rounded text-xs sm:text-sm",
            sortOption === "name-desc"
              ? "bg-[#1a1a4e] text-white"
              : selectedWristSize === null
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-gray-300",
          )}
        >
          Name Z‑A
        </button>
      </div>

      {/* Product Grid - Individual cards with 3D thumbnails */}
      <motion.div className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4" layout>
        <AnimatePresence mode="popLayout">
          {sortedItems.map((item, index) => {
            const count = getSelectedCount(item);
            const isSoldOut = item.soldOut;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.02 }}
                className="relative h-full"
              >
                {/* Count Badge (if selected) */}
                {count > 0 && (
                  <div className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 z-10 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1a1a4e] text-white flex items-center justify-center text-[10px] sm:text-xs font-bold shadow-md">
                    {count}
                  </div>
                )}

                {/* Add/Remove Button - Changed to pure Add/Remove controls overlay or keep simple */}
                {!isSoldOut && (
                  <div className="absolute -top-1.5 -left-1.5 sm:-top-2 sm:-left-2 z-10 flex gap-0.5 sm:gap-1">
                    {/* Remove Button (only if count > 0) */}
                    {count > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveItem(item);
                        }}
                        className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-red-500 text-white hover:bg-red-600 active:bg-red-700 flex items-center justify-center shadow-lg transition-colors"
                      >
                        <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    )}

                    {/* Add Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canAdd) onAddItem(item);
                      }}
                      disabled={!canAdd}
                      title={
                        !canAdd && selectedWristSize !== null
                          ? "Bracelet is now full – adding more may affect fit"
                          : undefined
                      }
                      className={cn(
                        "w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shadow-lg transition-colors",
                        canAdd
                          ? "bg-[#1a1a4e] text-white hover:bg-[#2a2a6e] active:bg-[#3a3a7e]"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed",
                      )}
                    >
                      <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                )}

                {/* Sold Out Badge */}
                {isSoldOut && (
                  <div className="absolute top-1.5 left-1/2 -translate-x-1/2 z-10 bg-[#1a1a4e] text-white text-[9px] sm:text-xs font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded">
                    SOLD OUT
                  </div>
                )}

                {/* Product Card */}
                <div
                  className={cn(
                    "bg-white rounded-xl sm:rounded-2xl border-2 p-2 sm:p-3 md:p-4 transition-all duration-300 h-full flex flex-col justify-between cursor-pointer active:scale-[0.98]",
                    count > 0
                      ? "border-[#1a1a4e] shadow-lg sm:shadow-xl"
                      : "border-gray-100 shadow-md hover:shadow-lg",
                    isSoldOut && "opacity-60",
                  )}
                  onClick={() => {
                    if (!isSoldOut && canAdd) onAddItem(item);
                  }}
                >
                  {/* Product Image / 3D Model */}
                  <div className="flex items-center justify-center h-16 xs:h-18 sm:h-20 md:h-24 mb-2 sm:mb-3">
                    {type === "charms" && (item as Charm).model3d ? (
                      <Charm3DThumbnail charm={item as Charm} size={thumbnailSize} />
                    ) : (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain p-1 sm:p-2"
                      />
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="text-center">
                    <p className="text-[11px] xs:text-xs sm:text-sm font-medium text-gray-800 mb-0.5 sm:mb-1 line-clamp-2 leading-tight">
                      {item.name}
                    </p>
                    <div className="flex items-center justify-center gap-1 sm:gap-2">
                      {item.salePrice ? (
                        <>
                          <span className="text-gray-400 line-through text-[10px] sm:text-sm">
                            {formatPrice(item.price)}
                          </span>
                          <span className="text-red-500 font-bold text-xs sm:text-base">
                            {formatPrice(item.salePrice)}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#1a1a4e] font-bold text-xs sm:text-base">{formatPrice(item.price)}</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Sort Info */}
    </div>
  );
};
