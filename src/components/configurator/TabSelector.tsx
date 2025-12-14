import { cn } from "@/lib/utils";

interface TabSelectorProps {
  activeTab: "charms" | "beads";
  onTabChange: (tab: "charms" | "beads") => void;
}

export const TabSelector = ({ activeTab, onTabChange }: TabSelectorProps) => {
  return (
    <div className="flex justify-center gap-4 mb-6">
      <button
        onClick={() => onTabChange("charms")}
        className={cn(
          "px-6 py-2 md:px-12 md:py-4 rounded-full text-sm md:text-xl font-bold uppercase tracking-wider transition-all duration-300",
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
          "px-6 py-2 md:px-12 md:py-4 rounded-full text-sm md:text-xl font-bold uppercase tracking-wider transition-all duration-300",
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
