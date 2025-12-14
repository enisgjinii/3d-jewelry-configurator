import { WristSize } from "@/types/configurator";
import { wristSizes } from "@/data/products";
import { cn } from "@/lib/utils";

interface WristSizeSelectorProps {
    selected: WristSize | null;
    onSelect: (size: WristSize) => void;
}

export const WristSizeSelector = ({ selected, onSelect }: WristSizeSelectorProps) => {
    return (
        <div className="space-y-4">
            <h3 className="text-xl font-bold text-[#1a1a4e] uppercase tracking-wide text-center">
                Your Wrist Size
            </h3>
            <div className="flex flex-wrap justify-center gap-3">
                {wristSizes.map((size) => (
                    <button
                        key={size.id}
                        onClick={() => onSelect(size)}
                        className={cn(
                            "px-4 py-3 rounded-lg border-2 transition-all duration-300 min-w-[100px]",
                            "text-sm font-medium",
                            selected?.id === size.id
                                ? "bg-[#1a1a4e] text-white border-[#1a1a4e] shadow-lg"
                                : "bg-white text-[#1a1a4e] border-gray-200 hover:border-[#1a1a4e]/50 shadow-md"
                        )}
                    >
                        {size.label} - {size.cm}cm
                    </button>
                ))}
            </div>
        </div>
    );
};
