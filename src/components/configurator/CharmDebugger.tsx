import { useState } from "react";
import { Charm, Bead } from "@/types/configurator";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export type DebugOverride = {
  rotation: [number, number, number];
  position: [number, number, number];
  scale: number;
};

interface CharmDebuggerProps {
  items: (Charm | Bead)[];
  selectedCharmId: string | null;
  onSelectCharm: (id: string) => void;
  overrides: Record<string, DebugOverride>;
  onUpdateOverride: (id: string, override: DebugOverride) => void;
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

  const currentOverride: DebugOverride =
    (selectedCharmId ? overrides[selectedCharmId] : null) || {
      rotation: [0, 0, 0],
      position: [0, 0, 0],
      scale: 1,
    };

  const [rotX, rotY, rotZ] = currentOverride.rotation.map((r) =>
    Math.round((r * 180) / Math.PI),
  );
  const [posX, posY, posZ] = currentOverride.position;
  const scale = currentOverride.scale;

  const updateRotation = (idx: 0 | 1 | 2, deg: number) => {
    if (!selectedCharmId) return;
    const newRot = [...currentOverride.rotation] as [number, number, number];
    newRot[idx] = (deg * Math.PI) / 180;
    onUpdateOverride(selectedCharmId, {
      ...currentOverride,
      rotation: newRot,
    });
  };

  const updatePosition = (idx: 0 | 1 | 2, val: number) => {
    if (!selectedCharmId) return;
    const newPos = [...currentOverride.position] as [number, number, number];
    newPos[idx] = val;
    onUpdateOverride(selectedCharmId, {
      ...currentOverride,
      position: newPos,
    });
  };

  const updateScale = (val: number) => {
    if (!selectedCharmId) return;
    onUpdateOverride(selectedCharmId, {
      ...currentOverride,
      scale: val,
    });
  };

  const handleReset = () => {
    if (!selectedCharmId) return;
    onUpdateOverride(selectedCharmId, {
      rotation: [0, 0, 0],
      position: [0, 0, 0],
      scale: 1,
    });
  };

  const handleCopy = () => {
    if (!selectedCharmId) return;
    const config = JSON.stringify(
      {
        id: selectedCharmId,
        rotationOffset: currentOverride.rotation, // In radians
        degrees: [rotX, rotY, rotZ],
        positionOffset: currentOverride.position,
        scaleMultiplier: currentOverride.scale,
      },
      null,
      2,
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

              {[
                { label: "X Position", val: posX, idx: 0 },
                { label: "Y Position", val: posY, idx: 1 },
                { label: "Z Position", val: posZ, idx: 2 },
              ].map((axis) => (
                <div key={axis.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{axis.label}</span>
                    <span className="font-mono">{axis.val.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-0.5}
                    max={0.5}
                    step={0.01}
                    value={axis.val}
                    onChange={(e) => updatePosition(axis.idx as 0 | 1 | 2, Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              ))}

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Scale</span>
                  <span className="font-mono">{scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.01}
                  value={scale}
                  onChange={(e) => updateScale(Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleReset} size="sm" variant="outline" className="flex-1">
                  Reset
                </Button>
                <Button onClick={handleCopy} size="sm" className="flex-1 gap-2">
                  <Copy className="w-3.5 h-3.5" />
                  Copy Config
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
