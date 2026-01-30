import { cn } from "@/lib/utils";

interface TabSelectorProps {
  activeTab: "charms" | "beads";
  onTabChange: (tab: "charms" | "beads") => void;
}

export const TabSelector = ({ activeTab, onTabChange }: TabSelectorProps) => {
  return (
    <div className="flex justify-center gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 md:mb-6">
      <button
        onClick={() => onTabChange("charms")}
        className={cn(
          "px-4 sm:px-6 md:px-10 lg:px-12 py-2 sm:py-2.5 md:py-3 lg:py-4 rounded-full text-xs sm:text-sm md:text-lg lg:text-xl font-bold uppercase tracking-wider transition-all duration-300 active:scale-[0.98]",
          activeTab === "charms"
            ? "bg-[#1a1a4e] text-white shadow-lg"
            : "bg-white text-[#1a1a4e] border-2 border-gray-200 hover:border-[#1a1a4e]/30",
        )}
      >
        Charms
      </button>
      <button
        onClick={() => onTabChange("beads")}
        className={cn(
          "px-4 sm:px-6 md:px-10 lg:px-12 py-2 sm:py-2.5 md:py-3 lg:py-4 rounded-full text-xs sm:text-sm md:text-lg lg:text-xl font-bold uppercase tracking-wider transition-all duration-300 active:scale-[0.98]",
          activeTab === "beads"
            ? "bg-[#1a1a4e] text-white shadow-lg"
            : "bg-white text-[#1a1a4e] border-2 border-gray-200 hover:border-[#1a1a4e]/30",
        )}
      >
        Beads
      </button>
    </div>
  );
};
