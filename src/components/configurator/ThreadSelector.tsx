import { motion } from "framer-motion";
import { ThreadSize } from "@/types/configurator";
import { cn } from "@/lib/utils";

interface ThreadSelectorProps {
  threads: ThreadSize[];
  selected: ThreadSize | null;
  onSelect: (thread: ThreadSize) => void;
}

export const ThreadSelector = ({
  threads,
  selected,
  onSelect,
}: ThreadSelectorProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-serif text-foreground">Select Thread Size</h3>
      <div className="grid grid-cols-2 gap-3">
        {threads.map((thread, index) => (
          <motion.button
            key={thread.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onSelect(thread)}
            className={cn(
              "relative p-4 rounded-xl glass-card hover-lift cursor-pointer text-left transition-all duration-300",
              selected?.id === thread.id
                ? "border-gold ring-1 ring-gold/50 shadow-lg shadow-gold/10"
                : "hover:border-gold/50",
            )}
          >
            {selected?.id === thread.id && (
              <motion.div
                layoutId="thread-selected"
                className="absolute inset-0 rounded-xl bg-gold/5"
                initial={false}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2">
                <span className="font-serif text-foreground">
                  {thread.name}
                </span>
                <span className="text-gold font-medium">${thread.price}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {thread.diameter}
              </span>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
