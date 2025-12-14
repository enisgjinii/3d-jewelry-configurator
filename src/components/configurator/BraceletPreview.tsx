import { motion, AnimatePresence } from "framer-motion";
import { Charm, ThreadSize } from "@/types/configurator";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface BraceletPreviewProps {
  thread: ThreadSize | null;
  charms: Charm[];
  onRemoveCharm: (index: number) => void;
  maxSlots: number;
}

export const BraceletPreview = ({ thread, charms, onRemoveCharm, maxSlots }: BraceletPreviewProps) => {
  // Calculate positions for charms on the bracelet circle
  const getSlotPosition = (index: number, total: number) => {
    const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
    const radius = 120;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  };

  const slots = Array.from({ length: maxSlots }, (_, i) => i);

  return (
    <div className="relative flex items-center justify-center py-8">
      {/* Outer glow */}
      <div className="absolute w-72 h-72 rounded-full bg-gradient-radial from-gold/10 via-transparent to-transparent" />
      
      {/* Bracelet ring */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={cn(
          "relative w-64 h-64 rounded-full border-4 transition-all duration-500",
          thread 
            ? "border-gold/60 shadow-lg shadow-gold/20" 
            : "border-border/30 border-dashed"
        )}
      >
        {/* Thread texture overlay */}
        {thread && (
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gold/10 via-transparent to-gold/5" />
        )}

        {/* Empty slots */}
        {slots.map((slotIndex) => {
          const pos = getSlotPosition(slotIndex, maxSlots);
          const hasCharm = slotIndex < charms.length;
          
          return (
            <div
              key={slotIndex}
              className="absolute w-10 h-10 -ml-5 -mt-5"
              style={{
                left: `calc(50% + ${pos.x}px)`,
                top: `calc(50% + ${pos.y}px)`,
              }}
            >
              {!hasCharm && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: slotIndex * 0.05 }}
                  className="w-full h-full rounded-full border-2 border-dashed border-border/40 flex items-center justify-center"
                >
                  <span className="text-muted-foreground/40 text-xs">+</span>
                </motion.div>
              )}
            </div>
          );
        })}

        {/* Charms */}
        <AnimatePresence mode="popLayout">
          {charms.map((charm, index) => {
            const pos = getSlotPosition(index, maxSlots);
            
            return (
              <motion.div
                key={`${charm.id}-${index}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="absolute w-12 h-12 -ml-6 -mt-6 cursor-pointer group"
                style={{
                  left: `calc(50% + ${pos.x}px)`,
                  top: `calc(50% + ${pos.y}px)`,
                }}
                onClick={() => onRemoveCharm(index)}
              >
                <div className="w-full h-full rounded-full bg-card border border-gold/30 shadow-lg shadow-gold/20 flex items-center justify-center text-xl hover:border-destructive/50 transition-colors">
                  {charm.image}
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <X className="w-3 h-3" />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Center text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            {thread ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-1"
              >
                <p className="text-muted-foreground text-sm">{thread.name}</p>
                <p className="text-xs text-muted-foreground/60">{thread.diameter}</p>
              </motion.div>
            ) : (
              <p className="text-muted-foreground/60 text-sm">Select a thread</p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
