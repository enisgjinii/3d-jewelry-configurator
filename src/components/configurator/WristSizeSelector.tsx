import { WristSize } from "@/types/configurator";
import { wristSizes } from "@/data/products";
import { cn } from "@/lib/utils";

interface WristSizeSelectorProps {
  selected: WristSize | null;
  onSelect: (size: WristSize) => void;
}

export const WristSizeSelector = ({ selected, onSelect }: WristSizeSelectorProps) => {
  return (
    <div className="space-y-3 sm:space-y-4">
      <h3 className="text-base sm:text-lg md:text-xl font-bold text-[#1a1a4e] uppercase tracking-wide text-center">
        Your Wrist Size
      </h3>
      <div className="grid grid-cols-2 xs:grid-cols-3 gap-2 sm:gap-3">
        {wristSizes.map((size) => (
          <button
            key={size.id}
            onClick={() => onSelect(size)}
            className={cn(
              "px-2 sm:px-3 md:px-4 py-2 sm:py-2.5 md:py-3 rounded-lg border-2 transition-all duration-300 w-full",
              "text-xs sm:text-sm font-medium active:scale-[0.98]",
              selected?.id === size.id
                ? "bg-[#1a1a4e] text-white border-[#1a1a4e] shadow-lg"
                : "bg-white text-[#1a1a4e] border-gray-200 hover:border-[#1a1a4e]/50 shadow-md",
            )}
          >
            <span className="block">{size.label}</span>
            <span className="block text-[10px] sm:text-xs opacity-80">{size.cm}cm</span>
          </button>
        ))}
      </div>
    </div>
  );
};
