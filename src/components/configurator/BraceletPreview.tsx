import { motion, AnimatePresence } from "framer-motion";
import { Charm, Bead, WristSize } from "@/types/configurator";
import { Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/contexts/CurrencyContext";

interface BraceletPreviewProps {
  charms: Charm[];
  beads: Bead[];
  wristSize: WristSize | null;
  onRemoveCharm: (index: number) => void;
  onRemoveBead: (index: number) => void;
  maxSlots: number;
}

export const BraceletPreview = ({
  charms,
  beads,
  wristSize,
  onRemoveCharm,
  onRemoveBead,
  maxSlots,
}: BraceletPreviewProps) => {
  const { formatPrice } = useCurrency();
  // Combine all items for display
  const allItems = [
    ...charms.map((c, i) => ({ ...c, type: "charm" as const, originalIndex: i })),
    ...beads.map((b, i) => ({ ...b, type: "bead" as const, originalIndex: i })),
  ];

  // Calculate positions for items on the bracelet circle
  const getSlotPosition = (index: number, total: number) => {
    // Start from top and go clockwise
    const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
    // Radius should match half of the container width (320px / 2 = 160px)
    // Subtracting a small amount to center the item on the line
    const radius = 160;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rotation: (angle * 180) / Math.PI + 90, // Rotate to face outward/inward
    };
  };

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
    <div className="relative flex flex-col items-center justify-center py-8">
      {/* Step Indicator */}
      <div className="absolute top-4 left-4 text-2xl font-bold text-[#1a1a4e]">
        1
      </div>

      {/* Header */}
      <div className="text-center mb-4">
        <h2 className="text-2xl font-black text-[#1a1a4e] uppercase tracking-wide">
          Do It Your Way
        </h2>
        <p className="text-lg font-bold text-[#1a1a4e]">3D Customizer</p>
        <p className="text-xl font-bold text-[#1a1a4e]">{formatPrice(6)}</p>
        {wristSize && (
          <p className="text-sm text-gray-500 mt-1">
            Starting price · Price adjusts while selecting charms
          </p>
        )}
      </div>

      {/* Bracelet Ring */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-[320px] h-[320px]"
      >
        {/* The circular bracelet */}
        <div className="absolute inset-0 rounded-full border-4 border-gray-300" />

        {/* Brand Charm at bottom */}
        <div
          className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 z-20"
        >
          <div className="bg-gray-200 px-4 py-2 rounded-lg shadow-md">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
              kompsós
            </span>
            <p className="text-[8px] text-gray-400">HANDMADE IN LONDON</p>
          </div>
        </div>

        {/* Items on bracelet */}
        <AnimatePresence mode="popLayout">
          {allItems.map((item, index) => {
            const pos = getSlotPosition(index, Math.max(allItems.length, 12));

            return (
              <motion.div
                key={`${item.id}-${index}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="absolute w-16 h-16 -ml-8 -mt-8 cursor-pointer group z-10"
                style={{
                  left: `calc(50% + ${pos.x}px)`,
                  top: `calc(50% + ${pos.y}px)`,
                  transform: `rotate(${pos.rotation}deg)`,
                }}
                onClick={() => {
                  if (item.type === "charm") {
                    onRemoveCharm(item.originalIndex);
                  } else {
                    onRemoveBead(item.originalIndex);
                  }
                }}
              >
                <div
                  className="w-full h-full rounded-full flex items-center justify-center transition-all duration-300 filter drop-shadow-md hover:drop-shadow-xl"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                {/* Remove button on hover */}
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20 shadow-sm" style={{ transform: `rotate(${-pos.rotation}deg)` }}>
                  <Minus className="w-3 h-3" />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Center text when empty */}
        {allItems.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-400 text-sm">
                Add charms or beads
              </p>
              <p className="text-gray-300 text-xs mt-1">
                Click + on any item
              </p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Instructions */}
      {allItems.length > 0 && (
        <div className="mt-6 text-center space-y-1">
          <p className="text-sm text-gray-500">
            When click - Possibility to remove or drag/move
          </p>
          <p className="text-sm text-gray-500">
            Charms need to be perfectly inserted, not one on each other
          </p>
        </div>
      )}
    </div>
  );
};
