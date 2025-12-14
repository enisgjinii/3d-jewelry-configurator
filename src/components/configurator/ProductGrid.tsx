import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Charm, Bead } from "@/types/configurator";
import { charms, beads, categories, beadTypes } from "@/data/products";
import { cn } from "@/lib/utils";
import { Plus, Minus } from "lucide-react";

interface ProductGridProps {
    type: "charms" | "beads";
    selectedItems: (Charm | Bead)[];
    onAddItem: (item: Charm | Bead) => void;
    onRemoveItem: (item: Charm | Bead) => void;
    maxItems: number;
}

export const ProductGrid = ({
    type,
    selectedItems,
    onAddItem,
    onRemoveItem,
    maxItems,
}: ProductGridProps) => {
    const [activeFilter, setActiveFilter] = useState("all");

    const items = type === "charms" ? charms : beads;
    const filters = type === "charms" ? categories : beadTypes;

    const filteredItems =
        activeFilter === "all"
            ? items
            : items.filter((item) => {
                if (type === "charms") {
                    return (item as Charm).category === activeFilter;
                }
                return (item as Bead).type === activeFilter;
            });

    const isSelected = (item: Charm | Bead) =>
        selectedItems.some((i) => i.id === item.id);

    const canAdd = selectedItems.length < maxItems;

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
        <div className="space-y-4">
            {/* Filter Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide justify-center">
                {filters.map((filter) => (
                    <button
                        key={filter.id}
                        onClick={() => setActiveFilter(filter.id)}
                        className={cn(
                            "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300",
                            activeFilter === filter.id
                                ? "bg-[#1a1a4e] text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        )}
                    >
                        {filter.name}
                    </button>
                ))}
            </div>

            {/* Info Text */}
            <p className="text-center text-gray-500 text-sm">
                {type === "charms"
                    ? "All charms have the same price, £6.00"
                    : "Three different types of beads - With around 10 colors variation for each"}
            </p>

            {/* Product Grid */}
            <motion.div
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
                layout
            >
                <AnimatePresence mode="popLayout">
                    {filteredItems.map((item, index) => {
                        const selected = isSelected(item);
                        const isSoldOut = item.soldOut;

                        return (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ delay: index * 0.03 }}
                                className="relative"
                            >
                                {/* Add/Remove Button */}
                                {!isSoldOut && (
                                    <button
                                        onClick={() => {
                                            if (selected) {
                                                onRemoveItem(item);
                                            } else if (canAdd) {
                                                onAddItem(item);
                                            }
                                        }}
                                        disabled={!selected && !canAdd}
                                        className={cn(
                                            "absolute -top-2 -left-2 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg",
                                            selected
                                                ? "bg-red-500 text-white hover:bg-red-600"
                                                : canAdd
                                                    ? "bg-[#1a1a4e] text-white hover:bg-[#2a2a6e]"
                                                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                                        )}
                                    >
                                        {selected ? (
                                            <Minus className="w-4 h-4" />
                                        ) : (
                                            <Plus className="w-4 h-4" />
                                        )}
                                    </button>
                                )}

                                {/* Sold Out Badge */}
                                {isSoldOut && (
                                    <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 bg-[#1a1a4e] text-white text-xs font-bold px-3 py-1 rounded">
                                        SOLD OUT
                                    </div>
                                )}

                                {/* Product Card */}
                                <div
                                    className={cn(
                                        "bg-white rounded-2xl border-2 p-4 transition-all duration-300",
                                        selected
                                            ? "border-[#1a1a4e] shadow-xl"
                                            : "border-gray-100 shadow-md hover:shadow-lg",
                                        isSoldOut && "opacity-60"
                                    )}
                                >
                                    {/* Product Image/Icon */}
                                    <div className="flex items-center justify-center h-24 mb-3">
                                        <div
                                            className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
                                            style={{
                                                backgroundColor: getColorStyle(item.color),
                                                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                            }}
                                        >
                                            {item.image}
                                        </div>
                                    </div>

                                    {/* Product Info */}
                                    <div className="text-center">
                                        <p className="text-sm font-medium text-gray-800 mb-1 line-clamp-2">
                                            {item.name}
                                        </p>
                                        <div className="flex items-center justify-center gap-2">
                                            {item.salePrice ? (
                                                <>
                                                    <span className="text-gray-400 line-through text-sm">
                                                        £{item.price.toFixed(2)}
                                                    </span>
                                                    <span className="text-red-500 font-bold">
                                                        £{item.salePrice.toFixed(2)}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="text-[#1a1a4e] font-bold">
                                                    £{item.price.toFixed(2)}
                                                </span>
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
            <p className="text-center text-[#1a1a4e] text-sm font-medium">
                Sort automatically by best-sellers if possible
            </p>
        </div>
    );
};
