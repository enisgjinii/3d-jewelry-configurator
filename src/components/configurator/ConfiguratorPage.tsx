import { useState } from "react";
import { motion } from "framer-motion";
import { ThreadSelector } from "./ThreadSelector";
import { CharmGrid } from "./CharmGrid";
import { BraceletPreview } from "./BraceletPreview";
import { PriceSummary } from "./PriceSummary";
import { Header } from "./Header";
import { threadSizes } from "@/data/products";
import { Charm, ThreadSize } from "@/types/configurator";
import { RotateCcw, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_CHARMS = 12;

export const ConfiguratorPage = () => {
  const [selectedThread, setSelectedThread] = useState<ThreadSize | null>(null);
  const [selectedCharms, setSelectedCharms] = useState<Charm[]>([]);

  const handleAddCharm = (charm: Charm) => {
    if (selectedCharms.length < MAX_CHARMS) {
      setSelectedCharms([...selectedCharms, charm]);
    }
  };

  const handleRemoveCharm = (index: number) => {
    setSelectedCharms(selectedCharms.filter((_, i) => i !== index));
  };

  const handleReset = () => {
    setSelectedThread(null);
    setSelectedCharms([]);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-24 pb-8 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="container mx-auto text-center max-w-2xl"
        >
          <h1 className="text-4xl md:text-5xl font-serif mb-4">
            Design Your <span className="gold-text">Perfect</span> Bracelet
          </h1>
          <p className="text-muted-foreground text-lg">
            Craft a one-of-a-kind piece that tells your story. Select your thread, add meaningful charms, and create something truly yours.
          </p>
        </motion.div>
      </section>

      {/* Main Configurator */}
      <main className="container mx-auto px-4 pb-12">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Sidebar - Thread & Charms */}
          <div className="lg:col-span-4 space-y-8 order-2 lg:order-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <ThreadSelector
                threads={threadSizes}
                selected={selectedThread}
                onSelect={setSelectedThread}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <CharmGrid
                onAddCharm={handleAddCharm}
                maxCharms={MAX_CHARMS}
                currentCount={selectedCharms.length}
              />
            </motion.div>
          </div>

          {/* Center - Preview */}
          <div className="lg:col-span-5 order-1 lg:order-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="sticky top-24"
            >
              <div className="glass-card rounded-3xl p-6 relative">
                {/* Reset Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>

                <BraceletPreview
                  thread={selectedThread}
                  charms={selectedCharms}
                  onRemoveCharm={handleRemoveCharm}
                  maxSlots={MAX_CHARMS}
                />

                {/* Instructions */}
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-4">
                  <Info className="w-4 h-4" />
                  <span>Click on a charm to remove it</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Sidebar - Summary */}
          <div className="lg:col-span-3 order-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="sticky top-24"
            >
              <PriceSummary
                thread={selectedThread}
                charms={selectedCharms}
              />

              {/* Feature highlights */}
              <div className="mt-6 space-y-3">
                {[
                  { icon: "✨", text: "Handcrafted with care" },
                  { icon: "📦", text: "Free shipping over $100" },
                  { icon: "🔄", text: "30-day returns" },
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="flex items-center gap-3 text-sm text-muted-foreground"
                  >
                    <span>{feature.icon}</span>
                    <span>{feature.text}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 Lumière Jewelry. All rights reserved.</p>
          <p className="mt-2 text-xs">Phase 1: 2D Prototype - 3D Version Coming Soon</p>
        </div>
      </footer>
    </div>
  );
};
