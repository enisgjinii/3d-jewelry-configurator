import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Charm, Bead, WristSize } from "@/types/configurator";
import { Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/contexts/CurrencyContext";
import { KOMPSOS_CHARM } from "@/data/products";

interface BraceletPreviewProps {
  items: (Charm | Bead)[];
  wristSize: WristSize | null;
  onRemoveItem: (index: number) => void;
  onReorderItems: (newOrder: (Charm | Bead)[]) => void;
  maxSlots: number;
}

export const BraceletPreview = ({
  items,
  wristSize,
  onRemoveItem,
  onReorderItems,
  maxSlots,
}: BraceletPreviewProps) => {
  const { formatPrice } = useCurrency();
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Combine Kompsos with user items
  // Kompsos is visual-only in this array? Or do we manage it?
  // Easier to prepend it for rendering logic.
  const allDisplayItems = [
    { ...KOMPSOS_CHARM, type: "charm" as const, isKompsos: true, originalIndex: -1 },
    ...items.map((item, i) => ({
      ...item,
      // Ensure type is set if missing, though it should be there from data
      type: (item as Charm).category ? "charm" : "bead",
      originalIndex: i, // Index in the `items` array
      isKompsos: false,
    })),
  ];

  // Logic to calculate slot position
  const getSlotPosition = (index: number, total: number) => {
    // Kompsos (index 0) is at Bottom (Math.PI / 2 or 90 deg).
    // Others fill Clockwise from the "Left" side.
    // Visually "Left" of Bottom is Clockwise in screen coords (Y down).
    // (Right=0, Bottom=PI/2, Left=PI)
    // So Clockwise fill is increasing angle.
    // Index 0: PI/2
    // Index 1: PI/2 + step
    // ...

    // We utilize the full circle minus a small buffer if needed, or evenly spaced.
    // Assuming 'total' includes Kompsos slot? 
    // Usually total = maxSlots + 1 (for Kompsos) if gaps are uniform?
    // Or if maxSlots is user items, total segments = maxSlots + 1.
    // Let's assume passed `total` is user items. Kompsos takes one extra "virtual" space?
    // User said "Komsos + elastic covered".
    // If bracelet size S has 12 slots, does that include Kompsos?
    // "fewer charm options available... elastic string shorter".
    // Usually "Size 12" means 12 beads per loop.
    // So distinct positions = maxSlots + 1 (Kompsos).

    const totalPositions = (maxSlots || 12) + 1; // User items + Kompsos
    const angleStep = (2 * Math.PI) / totalPositions;

    // Start at Bottom (PI/2)
    // Add index * step for Clockwise motion
    const angle = Math.PI / 2 + (index * angleStep);

    const radius = 160;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rotation: (angle * 180) / Math.PI + 90, // Adjust rotation as needed
    };
  };

  const handleDragEnd = (event: any, info: any, originalIndex: number) => {
    setDraggedIndex(null);

    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;

    const centerX = containerRect.left + containerRect.width / 2;
    const centerY = containerRect.top + containerRect.height / 2;

    const dropX = info.point.x - centerX;
    const dropY = info.point.y - centerY;

    // Calculate angle of drop (-PI to PI)
    const dropAngle = Math.atan2(dropY, dropX);

    // Normalize dropAngle to 0-2PI starting from Math.PI/2 (Bottom)
    // Logic: Current - Start. Handle wrapping.
    const startAngle = Math.PI / 2;

    // We want delta from startAngle in Clockwise direction.
    // (dropAngle - startAngle) should be positive?
    // atan2 gives -PI to PI.
    // Let's convert everything to 0-2PI relative to X-axis first.
    let fullDropAngle = dropAngle;
    if (fullDropAngle < 0) fullDropAngle += 2 * Math.PI; // 0 to 2PI

    // Start angle in 0-2PI term
    let fullStartAngle = startAngle; // PI/2 is positive.

    // Diff
    let relativeAngle = fullDropAngle - fullStartAngle;
    if (relativeAngle < 0) relativeAngle += 2 * Math.PI; // Normalize to 0-2PI CW from start

    const totalPositions = (maxSlots || 12) + 1;
    const angleStep = (2 * Math.PI) / totalPositions;

    // Estimate index
    // Index 0 is Kompsos.
    const estimatedIndex = Math.round(relativeAngle / angleStep);

    // Validate estimatedIndex is within user item range (1 to items.length)
    // We accept swaps if we are "close enough" to a valid existing slot.

    // Check closest user item index
    let bestSwapIndex = -1;
    let minDiff = Infinity;

    // Check against current user items (indices 1 to items.length)
    // We treat positions based on current item count? 
    // Or based on fixed slots?
    // Reordering usually snaps to *existing items*.
    for (let i = 1; i <= items.length; i++) {
      // center of slot i
      const slotAngle = i * angleStep;

      let diff = Math.abs(relativeAngle - slotAngle);
      if (diff < minDiff) {
        minDiff = diff;
        bestSwapIndex = i;
      }
    }

    // Threshold (half step)
    if (bestSwapIndex !== -1 && minDiff < angleStep * 0.8) {
      if (bestSwapIndex !== originalIndex + 1) { // originalIndex is 0-based in items array
        const newItems = [...items];
        const sourceUserIndex = originalIndex;
        const targetUserIndex = bestSwapIndex - 1;

        // Swap
        const [movedItem] = newItems.splice(sourceUserIndex, 1);
        newItems.splice(targetUserIndex, 0, movedItem);

        onReorderItems(newItems);
      }
    }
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

        <p className="text-xs text-blue-800 mt-1 font-medium bg-blue-50 inline-block px-2 py-1 rounded-full">
          Kompsos charm included
        </p>

        {wristSize && (
          <p className="text-sm text-gray-500 mt-1">
            Starting price · Price adjusts while selecting charms
          </p>
        )}
      </div>

      {/* Bracelet Ring */}
      <motion.div
        ref={containerRef}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-[320px] h-[320px] scale-[0.85] sm:scale-100 origin-center"
      >
        <div className="absolute inset-0 rounded-full border-4 border-gray-300" />

        <AnimatePresence mode="popLayout">
          {allDisplayItems.map((item, index) => {
            const totalPositions = (maxSlots || 12) + 1; // User items + Kompsos
            const pos = getSlotPosition(index, totalPositions);
            const isDragging = draggedIndex === item.originalIndex && !item.isKompsos;

            return (
              <motion.div
                key={item.isKompsos ? "kompsos" : `${item.id}-${index}`} // Use index in key to force re-render on reorder if ids are same? 
                // Actually if duplicates allowed, need unique IDs. 
                // Using index in key (`${index}`) is generally bad for reordering animation, 
                // but if we have duplicates, ID is not unique.
                // We should generate unique IDs for items in ConfiguratorPage.
                // For now, let's use `item.id + index`? 
                // Using `layout` prop with popLayout should handle it.

                layoutId={item.isKompsos ? "kompsos" : undefined} // Don't layout animate duplicates identically
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: isDragging ? 1.2 : 1,
                  opacity: 1,
                  zIndex: isDragging ? 50 : 10
                }}
                exit={{ scale: 0, opacity: 0 }}
                whileHover={item.isKompsos ? {} : { scale: 1.1 }}
                drag={!item.isKompsos}
                dragConstraints={containerRef}
                dragElastic={0.1}
                dragMomentum={false}
                onDragStart={() => !item.isKompsos && setDraggedIndex(item.originalIndex)}
                onDragEnd={(e, info) => !item.isKompsos && handleDragEnd(e, info, item.originalIndex)}
                className={cn(
                  "absolute w-16 h-16 -ml-8 -mt-8",
                  !item.isKompsos && "cursor-grab active:cursor-grabbing"
                )}
                style={{
                  left: `calc(50% + ${pos.x}px)`,
                  top: `calc(50% + ${pos.y}px)`,
                  transform: `rotate(${pos.rotation}deg)`,
                }}
                onClick={() => {
                  if (item.isKompsos) return;
                  if (!isDragging) onRemoveItem(item.originalIndex);
                }}
              >
                <div className={cn(
                  "w-full h-full rounded-full flex items-center justify-center transition-all duration-300 filter drop-shadow-md",
                  !item.isKompsos && "hover:drop-shadow-xl"
                )}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain pointer-events-none"
                  />
                </div>
                {!item.isKompsos && !isDragging && (
                  <div
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20 shadow-sm"
                    style={{ transform: `rotate(${-pos.rotation}deg)` }}
                  >
                    <Minus className="w-3 h-3" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {allDisplayItems.length === 1 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center pt-16">
              <p className="text-gray-400 text-sm">Add charms to the left</p>
              <p className="text-gray-300 text-xs mt-1">Start customizing</p>
            </div>
          </div>
        )}
      </motion.div>

      <div className="mt-6 text-center space-y-1">
        <p className="text-sm text-gray-500">
          Drag charms to reorder
        </p>
        <p className="text-sm text-gray-500">
          Fills Left to Right
        </p>
      </div>
    </div>
  );
};
