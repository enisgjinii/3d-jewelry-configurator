import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Sparkles } from "lucide-react";
import { ThreadSize, Charm } from "@/types/configurator";

interface PriceSummaryProps {
  thread: ThreadSize | null;
  charms: Charm[];
}

export const PriceSummary = ({ thread, charms }: PriceSummaryProps) => {
  const threadPrice = thread?.price || 0;
  const charmsPrice = charms.reduce((sum, charm) => sum + charm.price, 0);
  const totalPrice = threadPrice + charmsPrice;

  const isComplete = thread !== null && charms.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6 space-y-4"
    >
      <h3 className="text-lg font-serif text-foreground flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-gold" />
        Your Creation
      </h3>

      <div className="space-y-3">
        {/* Thread */}
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Thread</span>
          <span
            className={thread ? "text-foreground" : "text-muted-foreground/50"}
          >
            {thread ? `${thread.name} - $${thread.price}` : "Not selected"}
          </span>
        </div>

        {/* Charms */}
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">
            Charms ({charms.length})
          </span>
          <span
            className={
              charms.length > 0 ? "text-foreground" : "text-muted-foreground/50"
            }
          >
            {charms.length > 0 ? `$${charmsPrice}` : "None added"}
          </span>
        </div>

        {/* Divider */}
        <div className="border-t border-border/50" />

        {/* Total */}
        <div className="flex justify-between items-center">
          <span className="font-serif text-foreground">Total</span>
          <motion.span
            key={totalPrice}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-2xl font-serif gold-text"
          >
            ${totalPrice}
          </motion.span>
        </div>
      </div>

      {/* Add to Cart Button */}
      <Button
        variant="gold"
        size="lg"
        className="w-full"
        disabled={!isComplete}
      >
        <ShoppingBag className="w-5 h-5" />
        {isComplete ? "Add to Cart" : "Complete Your Bracelet"}
      </Button>

      {!isComplete && (
        <p className="text-xs text-muted-foreground text-center">
          Select a thread and add at least one charm to continue
        </p>
      )}
    </motion.div>
  );
};
