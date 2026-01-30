import { useState, useEffect } from "react";
import { Charm, Bead } from "@/types/configurator";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { charms, KOMPSOS_CHARM } from "@/data/products";

export type DebugOverride = {
  rotation: [number, number, number];
  position: [number, number, number];
  scale: number;
  wireframe?: boolean;
};

interface CharmDebuggerProps {
  items: (Charm | Bead)[];
  selectedCharmId: string | null;
  onSelectCharm: (id: string) => void;
  overrides: Record<string, DebugOverride>;
  onUpdateOverride: (id: string, override: DebugOverride) => void;
}

// Helper to get charm definition from products.ts
function getCharmDefinition(id: string): Charm | undefined {
  if (id === "kompsos-charm") return KOMPSOS_CHARM;
  return charms.find((c) => c.id === id);
}

// Get the base values from products.ts for a charm
function getBaseValues(id: string): { rotation: [number, number, number]; position: [number, number, number]; scale: number } {
  const charmDef = getCharmDefinition(id);
  return {
    rotation: (charmDef?.rotationOffset as [number, number, number]) || [0, 0, 0],
    position: (charmDef?.positionOffset as [number, number, number]) || [0, 0, 0],
    scale: charmDef?.scaleMultiplier || 1,
  };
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

  // Get base values from products.ts
  const baseValues = selectedCharmId ? getBaseValues(selectedCharmId) : { rotation: [0, 0, 0] as [number, number, number], position: [0, 0, 0] as [number, number, number], scale: 1 };

  const currentOverride: DebugOverride =
    (selectedCharmId ? overrides[selectedCharmId] : null) || {
      rotation: [0, 0, 0],
      position: [0, 0, 0],
      scale: 1,
      wireframe: false,
    };

  // Calculate FINAL values (base + adjustment) - this is what we display and edit
  const finalRotation: [number, number, number] = [
    baseValues.rotation[0] + currentOverride.rotation[0],
    baseValues.rotation[1] + currentOverride.rotation[1],
    baseValues.rotation[2] + currentOverride.rotation[2],
  ];
  const finalPosition: [number, number, number] = [
    baseValues.position[0] + currentOverride.position[0],
    baseValues.position[1] + currentOverride.position[1],
    baseValues.position[2] + currentOverride.position[2],
  ];
  const finalScale = baseValues.scale * currentOverride.scale;

  const [rotX, rotY, rotZ] = finalRotation.map((r) =>
    Math.round((r * 180) / Math.PI),
  );
  const [posX, posY, posZ] = finalPosition;
  const scale = finalScale;
  const isWireframe = !!currentOverride.wireframe;

  // Update rotation - user sets FINAL value, we compute the adjustment needed
  const updateRotation = (idx: 0 | 1 | 2, deg: number) => {
    if (!selectedCharmId) return;
    const newFinalRad = (deg * Math.PI) / 180;
    const newAdjustment = [...currentOverride.rotation] as [number, number, number];
    // adjustment = finalValue - baseValue
    newAdjustment[idx] = newFinalRad - baseValues.rotation[idx];
    onUpdateOverride(selectedCharmId, {
      ...currentOverride,
      rotation: newAdjustment,
    });
  };

  // Update position - user sets FINAL value, we compute the adjustment needed
  const updatePosition = (idx: 0 | 1 | 2, val: number) => {
    if (!selectedCharmId) return;
    const newAdjustment = [...currentOverride.position] as [number, number, number];
    // adjustment = finalValue - baseValue
    newAdjustment[idx] = val - baseValues.position[idx];
    onUpdateOverride(selectedCharmId, {
      ...currentOverride,
      position: newAdjustment,
    });
  };

  // Update scale - user sets FINAL value, we compute the multiplier needed
  const updateScale = (val: number) => {
    if (!selectedCharmId) return;
    // adjustment = finalValue / baseValue
    const newMultiplier = baseValues.scale > 0 ? val / baseValues.scale : 1;
    onUpdateOverride(selectedCharmId, {
      ...currentOverride,
      scale: newMultiplier,
    });
  };

  const toggleWireframe = () => {
    if (!selectedCharmId) return;
    onUpdateOverride(selectedCharmId, {
      ...currentOverride,
      wireframe: !isWireframe,
    });
  };

  // Reset to base values from products.ts (adjustment = 0)
  const handleReset = () => {
    if (!selectedCharmId) return;
    onUpdateOverride(selectedCharmId, {
      rotation: [0, 0, 0],
      position: [0, 0, 0],
      scale: 1,
      wireframe: false,
    });
  };

  const handleCopy = () => {
    if (!selectedCharmId) return;
    
    // Get the charm's base values from products.ts
    const charmDef = getCharmDefinition(selectedCharmId);
    const baseRotation = charmDef?.rotationOffset || [0, 0, 0];
    const basePosition = charmDef?.positionOffset || [0, 0, 0];
    const baseScale = charmDef?.scaleMultiplier || 1;
    
    // Calculate FINAL values (base + debug adjustment) - matches BraceletPreview3D logic
    const finalRotation: [number, number, number] = [
      baseRotation[0] + currentOverride.rotation[0],
      baseRotation[1] + currentOverride.rotation[1],
      baseRotation[2] + currentOverride.rotation[2],
    ];
    const finalPosition: [number, number, number] = [
      basePosition[0] + currentOverride.position[0],
      basePosition[1] + currentOverride.position[1],
      basePosition[2] + currentOverride.position[2],
    ];
    const finalScale = baseScale * currentOverride.scale;
    
    const finalDegrees = finalRotation.map((r) => Math.round((r * 180) / Math.PI));
    
    const config = JSON.stringify(
      {
        id: selectedCharmId,
        rotationOffset: finalRotation, // In radians - FINAL value
        degrees: finalDegrees,
        positionOffset: finalPosition, // FINAL value
        scaleMultiplier: finalScale,   // FINAL value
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
            <div className="space-y-6">
              {/* Inspection Mode */}
              <div className="flex items-center justify-between bg-white p-2 rounded border border-gray-100">
                <label className="text-xs font-medium text-gray-700">Show Wireframe</label>
                <div
                  className={`w-8 h-4 rounded-full p-0.5 cursor-pointer transition-colors ${
                    isWireframe ? "bg-blue-500" : "bg-gray-300"
                  }`}
                  onClick={toggleWireframe}
                >
                  <div
                    className={`w-3 h-3 bg-white rounded-full shadow-sm transform transition-transform ${
                      isWireframe ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </div>
              </div>

              {/* Rotation */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Rotation ({currentOverride.rotation.map((r) => Math.round((r * 180) / Math.PI)).join(", ")})
                  </h4>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      onUpdateOverride(selectedCharmId, {
                        ...currentOverride,
                        rotation: [0, 0, 0],
                      })
                    }
                    className="h-5 text-[10px] px-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    Reset Rot
                  </Button>
                </div>
                {[
                  { label: "X", val: rotX, idx: 0 },
                  { label: "Y", val: rotY, idx: 1 },
                  { label: "Z", val: rotZ, idx: 2 },
                ].map((axis) => (
                  <div key={axis.label} className="flex items-center gap-2">
                    <span className="w-4 text-xs font-medium text-gray-400">{axis.label}</span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={axis.val}
                      onChange={(e) => updateRotation(axis.idx as 0 | 1 | 2, Number(e.target.value))}
                      className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="relative">
                      <input
                        type="number"
                        min={-180}
                        max={180}
                        value={axis.val}
                        onChange={(e) =>
                          updateRotation(axis.idx as 0 | 1 | 2, Number(e.target.value))
                        }
                        className="w-12 text-xs border border-gray-200 rounded px-1 py-0.5 text-right font-mono"
                      />
                      <span className="absolute right-4 top-0.5 text-[10px] text-gray-400 pointer-events-none opacity-0">
                        °
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Position */}
              <div className="space-y-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Position ({currentOverride.position.map((p) => p.toFixed(2)).join(", ")})
                  </h4>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      onUpdateOverride(selectedCharmId, {
                        ...currentOverride,
                        position: [0, 0, 0],
                      })
                    }
                    className="h-5 text-[10px] px-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    Reset Pos
                  </Button>
                </div>
                {[
                  { label: "X", val: posX, idx: 0 },
                  { label: "Y", val: posY, idx: 1 },
                  { label: "Z", val: posZ, idx: 2 },
                ].map((axis) => (
                  <div key={axis.label} className="flex items-center gap-2">
                    <span className="w-4 text-xs font-medium text-gray-400">{axis.label}</span>
                    <input
                      type="range"
                      min={-0.5}
                      max={0.5}
                      step={0.01}
                      value={axis.val}
                      onChange={(e) => updatePosition(axis.idx as 0 | 1 | 2, Number(e.target.value))}
                      className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <input
                      type="number"
                      step={0.01}
                      value={Number(axis.val.toFixed(2))}
                      onChange={(e) =>
                        updatePosition(axis.idx as 0 | 1 | 2, Number(e.target.value))
                      }
                      className="w-12 text-xs border border-gray-200 rounded px-1 py-0.5 text-right font-mono"
                    />
                  </div>
                ))}
              </div>

              {/* Scale */}
              <div className="space-y-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Scale
                  </h4>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      onUpdateOverride(selectedCharmId, {
                        ...currentOverride,
                        scale: 1,
                      })
                    }
                    className="h-5 text-[10px] px-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    Reset Scale
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 text-xs font-medium text-gray-400">S</span>
                  <input
                    type="range"
                    min={0.1}
                    max={3}
                    step={0.01}
                    value={scale}
                    onChange={(e) => updateScale(Number(e.target.value))}
                    className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <input
                    type="number"
                    step={0.01}
                    value={Number(scale.toFixed(2))}
                    onChange={(e) => updateScale(Number(e.target.value))}
                    className="w-12 text-xs border border-gray-200 rounded px-1 py-0.5 text-right font-mono"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-gray-100 flex gap-2">
                <Button onClick={handleReset} size="sm" variant="outline" className="flex-1">
                  Reset All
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
