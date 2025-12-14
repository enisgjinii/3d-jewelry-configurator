import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Charm } from "@/types/configurator";
import { categories, charms } from "@/data/products";
import { cn } from "@/lib/utils";

interface CharmGridProps {
  onAddCharm: (charm: Charm) => void;
  maxCharms: number;
  currentCount: number;
}

export const CharmGrid = ({ onAddCharm, maxCharms, currentCount }: CharmGridProps) => {
  const [activeCategory, setActiveCategory] = useState("all");
  
  const filteredCharms = activeCategory === "all" 
    ? charms 
    : charms.filter(c => c.category === activeCategory);

  const canAdd = currentCount < maxCharms;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-serif text-foreground">Add Charms</h3>
        <span className="text-sm text-muted-foreground">
          {currentCount}/{maxCharms} slots
        </span>
      </div>
      
      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300",
              activeCategory === cat.id
                ? "bg-gold text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Charms Grid */}
      <motion.div 
        className="grid grid-cols-4 sm:grid-cols-6 gap-3"
        layout
      >
        <AnimatePresence mode="popLayout">
          {filteredCharms.map((charm, index) => (
            <motion.button
              key={charm.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: index * 0.03 }}
              onClick={() => canAdd && onAddCharm(charm)}
              disabled={!canAdd}
              className={cn(
                "group relative aspect-square rounded-xl glass-card flex flex-col items-center justify-center gap-1 transition-all duration-300",
                canAdd 
                  ? "hover:border-gold/50 hover:shadow-lg hover:shadow-gold/10 hover:-translate-y-1 cursor-pointer" 
                  : "opacity-50 cursor-not-allowed"
              )}
            >
              <span className="text-2xl">{charm.image}</span>
              <span className="text-xs text-muted-foreground group-hover:text-gold transition-colors">
                ${charm.price}
              </span>
              {canAdd && (
                <div className="absolute inset-0 rounded-xl bg-gold/0 group-hover:bg-gold/5 transition-colors" />
              )}
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
