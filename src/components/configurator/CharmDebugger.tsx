import { useState, useEffect } from "react";
import { Charm, Bead } from "@/types/configurator";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CharmDebuggerProps {
  items: (Charm | Bead)[];
  selectedCharmId: string | null;
  onSelectCharm: (id: string) => void;
  overrides: Record<string, [number, number, number]>;
  onUpdateOverride: (id: string, rotation: [number, number, number]) => void;
}

export function CharmDebugger({
  items,
  selectedCharmId,
  onSelectCharm,
  overrides,
  onUpdateOverride,
}: CharmDebuggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Dedup items for the dropdown
  const uniqueItems = Array.from(new Set(items.map((i) => i.id))).map((id) =>
    items.find((i) => i.id === id)
  ) as (Charm | Bead)[];

  const currentRotation = (selectedCharmId ? overrides[selectedCharmId] : null) || [0, 0, 0];
  const [rotX, rotY, rotZ] = currentRotation.map((r) => Math.round((r * 180) / Math.PI));

  const updateRotation = (idx: 0 | 1 | 2, deg: number) => {
    if (!selectedCharmId) return;
    const newRot = [...currentRotation] as [number, number, number];
    newRot[idx] = (deg * Math.PI) / 180;
    onUpdateOverride(selectedCharmId, newRot);
  };

  const handleCopy = () => {
    if (!selectedCharmId) return;
    const config = JSON.stringify(
      {
        id: selectedCharmId,
        rotationOffset: currentRotation, // In radians
        degrees: [rotX, rotY, rotZ],
      },
      null,
      2
    );
    navigator.clipboard.writeText(config);
    alert(`Copied config for ${selectedCharmId}`);
  };

  if (items.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-900">Charm Debugger</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="text-xs h-7"
        >
          {isOpen ? "Hide" : "Show"}
        </Button>
      </div>

      {isOpen && (
        <div className="space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Select Charm</label>
            <select
              className="w-full text-sm border-gray-300 rounded-md p-1.5"
              value={selectedCharmId || ""}
              onChange={(e) => onSelectCharm(e.target.value)}
            >
              <option value="">-- Select a charm --</option>
              {uniqueItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.id})
                </option>
              ))}
            </select>
          </div>

          {selectedCharmId && (
            <div className="space-y-3">
              {[
                { label: "X Rotation", val: rotX, idx: 0 },
                { label: "Y Rotation", val: rotY, idx: 1 },
                { label: "Z Rotation", val: rotZ, idx: 2 },
              ].map((axis) => (
                <div key={axis.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{axis.label}</span>
                    <span className="font-mono">{axis.val}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={axis.val}
                    onChange={(e) => updateRotation(axis.idx as 0 | 1 | 2, Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              ))}

              <Button onClick={handleCopy} size="sm" className="w-full mt-2 gap-2">
                <Copy className="w-3.5 h-3.5" />
                Copy Config
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
