import { useState, useRef, useMemo, useEffect, useCallback } from "react";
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

// Helper function to calculate sizes based on width
const calculateSizes = (width: number) => {
  if (width < 400) {
    return { ringRadius: 100, charmSize: 48 };
  } else if (width < 640) {
    return { ringRadius: 115, charmSize: 54 };
  }
  return { ringRadius: 140, charmSize: 68 };
};

// Custom hook for responsive sizing - with stable initialization
function useResponsiveSizes() {
  const [sizes, setSizes] = useState(() => {
    // Safe SSR-compatible initialization
    if (typeof window !== 'undefined') {
      return calculateSizes(window.innerWidth);
    }
    return { ringRadius: 140, charmSize: 68 };
  });
  
  useEffect(() => {
    const updateSizes = () => {
      const newSizes = calculateSizes(window.innerWidth);
      setSizes(prev => {
        // Only update if values changed to prevent unnecessary re-renders
        if (prev.ringRadius !== newSizes.ringRadius || prev.charmSize !== newSizes.charmSize) {
          return newSizes;
        }
        return prev;
      });
    };
    
    // Run once on mount to ensure correct initial value
    updateSizes();
    
    window.addEventListener('resize', updateSizes);
    return () => window.removeEventListener('resize', updateSizes);
  }, []);
  
  return sizes;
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
  const { ringRadius: RING_RADIUS, charmSize: CHARM_SIZE } = useResponsiveSizes();

  // Combine Kompsos with user items
  // Kompsos is visual-only in this array? Or do we manage it?
  // Easier to prepend it for rendering logic.
  const allDisplayItems = useMemo(() => [
    { ...KOMPSOS_CHARM, type: "charm" as const, isKompsos: true, originalIndex: -1 },
    ...items.map((item, i) => ({
      ...item,
      // Ensure type is set if missing, though it should be there from data
      type: (item as Charm).category ? "charm" : "bead",
      originalIndex: i, // Index in the `items` array
      isKompsos: false,
      scaleMultiplier: (item as Charm).scaleMultiplier,
    })),
  ], [items]);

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
    const angle = Math.PI / 2 + index * angleStep;

    const radius = 160;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rotation: (angle * 180) / Math.PI + 90, // Adjust rotation as needed
    };
  };

  const handleDragEnd = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: { point: { x: number; y: number } },
    originalIndex: number,
  ) => {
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
    const fullStartAngle = startAngle; // PI/2 is positive.

    // Diff
    let relativeAngle = fullDropAngle - fullStartAngle;
    if (relativeAngle < 0) relativeAngle += 2 * Math.PI; // Normalize to 0-2PI CW from start

    const VISUAL_RADIUS = 145; // Fixed radius used in render
    const CHARM_SPACING = 50; // Fixed spacing used in render
    const angleStep = CHARM_SPACING / VISUAL_RADIUS;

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

      // Logic check: relativeAngle is [0, 2PI] clockwise from Start(Bottom).
      // slotAngle is i * angleStep.
      // E.g. i=1 => 1 * step.
      // If relativeAngle is close to slotAngle, it's a match.

      const diff = Math.abs(relativeAngle - slotAngle);
      // Handle wrapping around 2PI if needed?
      // relativeAngle is normalized 0-2PI. slotAngle is small (e.g. PI).
      // If relativeAngle is near 2PI and slotAngle is near 0, might be close?
      // But we prevent dragging Kompsos (Index 0).

      if (diff < minDiff) {
        minDiff = diff;
        bestSwapIndex = i;
      }
    }

    // Threshold (half step)
    if (bestSwapIndex !== -1 && minDiff < angleStep * 0.8) {
      if (bestSwapIndex !== originalIndex + 1) {
        // originalIndex is 0-based in items array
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
    <div className="relative flex flex-col items-center justify-center py-4 sm:py-6 md:py-8">
      {/* Header */}
      <div className="text-center mb-2 sm:mb-4">
        <h2 className="text-lg sm:text-xl md:text-2xl font-black text-[#1a1a4e] uppercase tracking-wide">
          Do It Your Way
        </h2>
        <p className="text-sm sm:text-base md:text-lg font-bold text-[#1a1a4e]">3D Customizer</p>

        {wristSize && (
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Starting price · Price adjusts while selecting charms
          </p>
        )}
      </div>

      {/* Bracelet Ring */}
      <motion.div
        ref={containerRef}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-[240px] h-[240px] xs:w-[270px] xs:h-[270px] sm:w-[320px] sm:h-[320px] scale-100 origin-center flex items-center justify-center">
        {/* Ring Visualization - Advanced Slot-Based Positioning */}
        {(() => {
          // ============================================
          // ADVANCED SLOT-BASED POSITIONING ALGORITHM
          // ============================================

          // Use responsive values from hook

          // Calculate total slots based on wrist size
          // Kompsos takes slot 0, user charms fill slots 1 to N
          const totalSlots = (maxSlots || 12) + 1; // +1 for Kompsos

          // Calculate angle step: divide full circle by total slots
          const slotAngle = (2 * Math.PI) / totalSlots;

          // Start angle: Kompsos at bottom (90° = PI/2)
          // Charms fill clockwise which is "left to right" from user perspective
          const START_ANGLE = Math.PI / 2;

          return (
            <>
              {/* Bracelet Ring */}
              <div
                className="absolute rounded-full border-4 border-gray-300 transition-all duration-300"
                style={{
                  width: RING_RADIUS * 2,
                  height: RING_RADIUS * 2,
                }}
              />

              <AnimatePresence mode="popLayout">
                {allDisplayItems.map((item, index) => {
                  // Calculate position using slot-based algorithm
                  // Each charm is placed at its discrete slot position
                  const angle = START_ANGLE + index * slotAngle;

                  // Convert polar to cartesian coordinates
                  const x = Math.cos(angle) * RING_RADIUS;
                  const y = Math.sin(angle) * RING_RADIUS;

                  // Rotation to orient charm radially (facing outward)
                  // No rotation keeps images upright, or use: (angle * 180 / PI) + 90
                  const rotation = 0; // Keep images upright for readability

                  const kompsosScale = item.isKompsos ? (item.scaleMultiplier ?? 1) : 1;
                  const itemSize = CHARM_SIZE * kompsosScale;

                  const isDragging = draggedIndex === item.originalIndex && !item.isKompsos;

                  return (
                    <motion.div
                      key={item.isKompsos ? "kompsos" : `${item.id}-${index}`}
                      layoutId={item.isKompsos ? "kompsos" : undefined}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{
                        scale: isDragging ? 1.2 : 1,
                        opacity: 1,
                        zIndex: isDragging ? 50 : 10,
                      }}
                      exit={{ scale: 0, opacity: 0 }}
                      whileHover={item.isKompsos ? {} : { scale: 1.1 }}
                      drag={!item.isKompsos}
                      dragConstraints={containerRef}
                      dragElastic={0.1}
                      dragMomentum={false}
                      onDragStart={() => !item.isKompsos && setDraggedIndex(item.originalIndex)}
                      onDragEnd={(e, info) =>
                        !item.isKompsos && handleDragEnd(e, info, item.originalIndex)
                      }
                      className={cn(
                        "absolute flex items-center justify-center",
                        !item.isKompsos && "cursor-grab active:cursor-grabbing",
                      )}
                      style={{
                        width: itemSize,
                        height: itemSize,
                        left: `calc(50% + ${x}px - ${itemSize / 2}px)`,
                        top: `calc(50% + ${y}px - ${itemSize / 2}px)`,
                        transform: `rotate(${rotation}deg)`,
                      }}
                      onClick={() => {
                        if (item.isKompsos) return;
                        if (!isDragging) onRemoveItem(item.originalIndex);
                      }}
                    >
                      <div
                        className={cn(
                          "w-full h-full flex items-center justify-center transition-all duration-300 filter drop-shadow-lg bg-white/50",
                          item.isKompsos ? "rounded-xl" : "rounded-full",
                          !item.isKompsos && "hover:drop-shadow-xl",
                        )}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className={cn(
                            "w-full h-full object-contain pointer-events-none",
                            item.isKompsos ? "p-0" : "p-1",
                          )}
                        />
                      </div>
                      {!item.isKompsos && !isDragging && (
                        <div
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20 shadow-sm"
                          style={{ transform: `rotate(${-rotation}deg)` }}
                        >
                          <Minus className="w-3 h-3" />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {allDisplayItems.length === 1 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center pt-8">
                    <p className="text-gray-400 text-sm font-medium">Add charms to the left</p>
                    <p className="text-gray-300 text-xs mt-1">Start customizing</p>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </motion.div>

      <div className="mt-3 sm:mt-4 md:mt-6 text-center space-y-0.5 sm:space-y-1">
        <p className="text-xs sm:text-sm text-gray-500">Drag charms to reorder</p>
        <p className="text-xs sm:text-sm text-gray-500">Fills Left to Right</p>
      </div>
    </div>
  );
};
