import {
  Suspense,
  useMemo,
  Component,
  ReactNode,
  useState,
  useEffect,
  useCallback,
  Fragment,
  useRef,
} from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, Center, Html } from "@react-three/drei";
import { Charm, Bead, WristSize } from "@/types/configurator";
import { KOMPSOS_CHARM } from "@/data/products";
import { analyzeModelGeometry, calculateCharmPositions } from "@/utils/charmPlacement";
import * as THREE from "three";
import type { DebugOverride } from "./CharmDebugger";

const modelAnalysisCache = new Map<string, ReturnType<typeof analyzeModelGeometry>>();

function isThreeMesh(obj: THREE.Object3D): obj is THREE.Mesh {
  return (obj as THREE.Mesh).isMesh === true;
}

interface BraceletPreview3DProps {
  items: (Charm | Bead)[];
  wristSize: WristSize | null;
  maxSlots: number;
  debugOverrides?: Record<string, DebugOverride>;
}

// Error boundary for catching 3D component errors
interface ErrorBoundaryState {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackComponent: ReactNode;
}

class ModelErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("3D Model Error:", error.message, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallbackComponent;
    }
    return this.props.children;
  }
}

// Fallback sphere geometry when model fails to load
function FallbackCharm({
  position,
  rotation,
  color = "#d4a373",
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color?: string;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <sphereGeometry args={[0.2, 16, 16]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
    </mesh>
  );
}

// Loading placeholder - small spinning indicator
function LoadingPlaceholder({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position}>
      <torusGeometry args={[0.1, 0.02, 8, 16]} />
      <meshBasicMaterial color="#ffffff" opacity={0.5} transparent />
    </mesh>
  );
}

// Advanced charm model component with auto-centering for band threading
// Uses bounding box calculations to ensure band passes through charm's center hole
function CharmModel({
  modelPath,
  position,
  angle,
  charmId,
  rotationOffset,
  scaleMultiplier = 1,
  enamelColor,
  debugRotation,
  debugPosition,
  debugScale,
  debugWireframe,
}: {
  modelPath: string;
  position: [number, number, number];
  angle: number;
  charmId: string;
  rotationOffset?: [number, number, number];
  scaleMultiplier?: number;
  enamelColor?: string;
  debugRotation?: [number, number, number] | undefined;
  debugPosition?: [number, number, number] | undefined;
  debugScale?: number | undefined;
  debugWireframe?: boolean | undefined;
}) {
  const { scene } = useGLTF(modelPath);

  const disableHoleAlignment = charmId === "clover" || charmId === "blue-eye";

  const metadata = useMemo(() => {
    const cached = modelAnalysisCache.get(modelPath);
    if (cached) return cached;
    const computed = analyzeModelGeometry(scene);
    modelAnalysisCache.set(modelPath, computed);
    return computed;
  }, [modelPath, scene]);

  // Calculate proper positioning using bounding box
  const clonedScene = useMemo(() => {
    const cloned = scene.clone(true);

    const scaleFactor = (metadata?.optimalScale || 1) * scaleMultiplier * (debugScale || 1);

    cloned.traverse((child) => {
      if (!isThreeMesh(child)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      // Clone material safely whether it's an array or a single material
      if (Array.isArray(child.material)) {
        child.material = child.material.map((m) =>
          m && typeof (m as THREE.Material).clone === "function" ? (m as THREE.Material).clone() : m,
        );
        child.material.forEach((m) => {
          if (m) (m as THREE.MeshStandardMaterial).wireframe = !!debugWireframe;
        });
      } else if (child.material && typeof (child.material as THREE.Material).clone === "function") {
        child.material = (child.material as THREE.Material).clone();
        (child.material as THREE.MeshStandardMaterial).wireframe = !!debugWireframe;
      }
      // Apply enamel color to polySurface28 mesh if specified
      if (enamelColor && child.name === "polySurface28") {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => {
            if (m) (m as THREE.MeshStandardMaterial).color = new THREE.Color(enamelColor);
          });
        } else if (child.material) {
          (child.material as THREE.MeshStandardMaterial).color = new THREE.Color(enamelColor);
        }
      }
    });
    cloned.scale.setScalar(scaleFactor);

    // Center by bounding box center
    const scaledBox = new THREE.Box3().setFromObject(cloned);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);
    cloned.position.sub(scaledCenter);

    // Shift model so the detected hole center becomes the local origin.
    // This guarantees the elastic band (placed at the charm position) passes through the hole.
    if (!disableHoleAlignment && metadata?.attachmentPoint) {
      const holeCenter = metadata.attachmentPoint.clone().multiplyScalar(scaleFactor);
      cloned.position.sub(holeCenter);
    }

    return cloned;
  }, [scene, metadata, scaleMultiplier, debugScale, debugWireframe, disableHoleAlignment, enamelColor]);

  // Base rotation: face outward from the bracelet center
  // Charms should lay flat on the bracelet plane and face outward
  // No extra rotation needed for most charms - they should naturally face outward
  const effectiveExtra: [number, number, number] = debugRotation !== undefined 
    ? debugRotation 
    : [0, 0, 0];

  // Calculate rotation to face outward from the bracelet center
  // The charm's front should face radially outward
  const baseEuler = new THREE.Euler(
    (rotationOffset?.[0] || 0) + (effectiveExtra[0] || 0),
    -angle + Math.PI / 2 + (rotationOffset?.[1] || 0) + (effectiveExtra[1] || 0),
    (rotationOffset?.[2] || 0) + (effectiveExtra[2] || 0),
    "YXZ",
  );
  const finalQuaternion = new THREE.Quaternion().setFromEuler(baseEuler);

  const finalPosition: [number, number, number] = debugPosition
    ? [
        position[0] + debugPosition[0],
        position[1] + debugPosition[1],
        position[2] + debugPosition[2],
      ]
    : position;

  return <primitive object={clonedScene} position={finalPosition} quaternion={finalQuaternion} />;
}

// Wrapped charm model with error boundary
function SafeCharmModel({
  modelPath,
  position,
  angle,
  charmId,
  rotationOffset,
  scaleMultiplier,
  enamelColor,
  debugRotation,
  debugPosition,
  debugScale,
  debugWireframe,
}: {
  modelPath: string;
  position: [number, number, number];
  angle: number;
  charmId: string;
  rotationOffset?: [number, number, number];
  scaleMultiplier?: number;
  enamelColor?: string;
  debugRotation?: [number, number, number] | undefined;
  debugPosition?: [number, number, number] | undefined;
  debugScale?: number | undefined;
  debugWireframe?: boolean | undefined;
}) {
  // Fallback rotation for error/loading states
  const fallbackRotation: [number, number, number] = [0, -angle + Math.PI / 2, 0];
  const fallback = (
    <FallbackCharm position={position} rotation={fallbackRotation} color="#cc6b4a" />
  );
  const loadingFallback = <LoadingPlaceholder position={position} />;

  return (
    <ModelErrorBoundary fallbackComponent={fallback}>
      <Suspense fallback={loadingFallback}>
        <CharmModel
          modelPath={modelPath}
          position={position}
          angle={angle}
          charmId={charmId}
          rotationOffset={rotationOffset}
          scaleMultiplier={scaleMultiplier}
          enamelColor={enamelColor}
          debugRotation={debugRotation}
          debugPosition={debugPosition}
          debugScale={debugScale}
          debugWireframe={debugWireframe}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}

function LoadingFallback() {
  return (
    <Html center>
      <div className="animate-pulse text-white text-sm bg-black/50 px-2 py-1 rounded">
        Loading 3D Scene...
      </div>
    </Html>
  );
}

function CharmMetadataLoader({
  modelPath,
  onReady,
}: {
  modelPath: string;
  onReady: () => void;
}) {
  const { scene } = useGLTF(modelPath);

  const computed = useMemo(() => analyzeModelGeometry(scene), [scene]);

  useEffect(() => {
    const cached = modelAnalysisCache.get(modelPath);
    if (cached !== computed) {
      modelAnalysisCache.set(modelPath, computed);
      onReady();
    }
  }, [modelPath, computed, onReady]);

  return null;
}

function BraceletRing({
  items,
  maxSlots,
  debugOverrides,
}: {
  items: (Charm | Bead)[];
  maxSlots: number;
  debugOverrides?: Record<string, DebugOverride>;
}) {
  const [metadataVersion, setMetadataVersion] = useState(0);
  const handleMetadataReady = useCallback(() => {
    setMetadataVersion((value) => value + 1);
  }, []);

  // Combine Kompsos + user items
  const allItems = useMemo(
    () => [
      { ...KOMPSOS_CHARM, isKompsos: true },
      ...items.map((item, i) => ({ ...item, isKompsos: false, originalIndex: i })),
    ],
    [items],
  );

  const minSlots = Math.max(1, maxSlots);
  const totalSlots = minSlots + 1;
  const radius = 1.35;

  const metadataForItems = useMemo(() => {
    void metadataVersion;
    return allItems.map((item) => {
      const charm = item as Charm;
      if (!charm.model3d) return null;
      const base = modelAnalysisCache.get(charm.model3d);
      if (!base) return null;
      const scaleMultiplier = charm.scaleMultiplier ?? 1;
      return {
        ...base,
        optimalScale: (base.optimalScale ?? 1) * scaleMultiplier,
        arcWidth: base.arcWidth * scaleMultiplier,
      };
    });
  }, [allItems, metadataVersion]);

  const positions = useMemo(() => {
    return calculateCharmPositions(metadataForItems, radius, totalSlots);
  }, [metadataForItems, radius, totalSlots]);

  // Create the bracelet ring geometry - thin elastic band
  const ringGeometry = useMemo(() => {
    return new THREE.TorusGeometry(radius, 0.018, 16, 100);
  }, [radius]);

  return (
    <group>
      {/* Bracelet Ring */}
      <mesh geometry={ringGeometry} rotation={[Math.PI / 2, Math.PI, 0]}>
        <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Charm Models */}
      {allItems.map((item, index) => {
        const charm = item as Charm;

        const positionData = positions[index];
        const angle = positionData?.angle ?? 0;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        // Y position: negative offset to DROP charms so the band passes
        // through their detected HOLE center (we shift the model origin to the hole)
        const yOffset = positionData?.position.y ?? 0;
        const modelPosition: [number, number, number] = [x, yOffset, z];
        const modelRotation: [number, number, number] = [0, -angle + Math.PI / 2, 0];

        // If no 3D model path, show fallback sphere
        if (!charm.model3d) {
          return (
            <FallbackCharm
              key={`${charm.id}-${index}-fallback`}
              position={modelPosition}
              rotation={modelRotation}
              color="#9e9e9e"
            />
          );
        }

        const debugRotation = debugOverrides?.[charm.id]?.rotation;
        const debugPosition = debugOverrides?.[charm.id]?.position;
        const debugScale = debugOverrides?.[charm.id]?.scale;
        const debugWireframe = debugOverrides?.[charm.id]?.wireframe;

        // Combine charm's built-in position offset with debug position (both in local space)
        const charmPosOffset = charm.positionOffset || [0, 0, 0];
        const combinedDebugPosition: [number, number, number] = [
          charmPosOffset[0] + (debugPosition?.[0] || 0),
          charmPosOffset[1] + (debugPosition?.[1] || 0),
          charmPosOffset[2] + (debugPosition?.[2] || 0),
        ];

        return (
          <Fragment key={`${charm.id}-${index}`}>
            <CharmMetadataLoader modelPath={charm.model3d} onReady={handleMetadataReady} />
            <SafeCharmModel
              modelPath={charm.model3d}
              position={modelPosition}
              angle={angle}
              charmId={charm.id}
              rotationOffset={charm.rotationOffset}
              scaleMultiplier={charm.scaleMultiplier}
              enamelColor={charm.enamelColor}
              debugRotation={debugRotation}
              debugPosition={combinedDebugPosition}
              debugScale={debugScale}
              debugWireframe={debugWireframe}
            />
          </Fragment>
        );
      })}
    </group>
  );
}

export const BraceletPreview3D = ({
  items,
  maxSlots,
  debugOverrides,
}: BraceletPreview3DProps) => {
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const controlsRef = useRef<React.ElementRef<typeof OrbitControls>>(null);

  // Zoom control functions for mobile
  const handleZoomIn = useCallback(() => {
    if (controlsRef.current) {
      const camera = controlsRef.current.object;
      const minDistance = controlsRef.current.minDistance;
      const currentDistance = camera.position.length();
      const newDistance = Math.max(minDistance, currentDistance - 0.8);
      const scale = newDistance / currentDistance;
      camera.position.multiplyScalar(scale);
      controlsRef.current.update();
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (controlsRef.current) {
      const camera = controlsRef.current.object;
      const maxDistance = controlsRef.current.maxDistance;
      const currentDistance = camera.position.length();
      const newDistance = Math.min(maxDistance, currentDistance + 0.8);
      const scale = newDistance / currentDistance;
      camera.position.multiplyScalar(scale);
      controlsRef.current.update();
    }
  }, []);

  const handleResetView = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, []);

  return (
    <div className="w-full aspect-square sm:aspect-[4/3] md:aspect-[4/3] lg:aspect-[4/3] min-h-[280px] max-h-[500px] rounded-xl overflow-hidden bg-white border border-gray-200 relative">
      {/* Control buttons container */}
      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 flex flex-col gap-1.5 sm:gap-2">
        {/* Auto-rotate toggle button */}
        <button
          onClick={() => setIsAutoRotate(!isAutoRotate)}
          className="bg-white/90 hover:bg-white px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-medium text-gray-700 shadow-md border border-gray-200 flex items-center gap-1 sm:gap-1.5 transition-all active:scale-95"
        >
          {isAutoRotate ? (
            <>
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="hidden xs:inline">Auto Rotate</span>
              <span className="xs:hidden">Auto</span>
            </>
          ) : (
            <>
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full"></span>
              <span>Paused</span>
            </>
          )}
        </button>
      </div>

      {/* Mobile Zoom Controls - Left side */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10 flex flex-col gap-1.5 sm:gap-2">
        <button
          onClick={handleZoomIn}
          className="w-8 h-8 sm:w-10 sm:h-10 bg-white/90 hover:bg-white rounded-full shadow-md border border-gray-200 flex items-center justify-center text-gray-700 transition-all active:scale-95 active:bg-gray-100"
          aria-label="Zoom in"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-5 sm:h-5">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="11" y1="8" x2="11" y2="14"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </button>
        <button
          onClick={handleZoomOut}
          className="w-8 h-8 sm:w-10 sm:h-10 bg-white/90 hover:bg-white rounded-full shadow-md border border-gray-200 flex items-center justify-center text-gray-700 transition-all active:scale-95 active:bg-gray-100"
          aria-label="Zoom out"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-5 sm:h-5">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </button>
        <button
          onClick={handleResetView}
          className="w-8 h-8 sm:w-10 sm:h-10 bg-white/90 hover:bg-white rounded-full shadow-md border border-gray-200 flex items-center justify-center text-gray-700 transition-all active:scale-95 active:bg-gray-100"
          aria-label="Reset view"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-4 sm:h-4">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
          </svg>
        </button>
      </div>

      {/* Touch hint for mobile users */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 sm:hidden">
        <p className="text-[9px] text-gray-400 bg-white/80 px-2 py-0.5 rounded-full">
          Drag to rotate • Pinch to zoom
        </p>
      </div>

      <Canvas
        camera={{ position: [0, 3.2, 4.8], fov: 50 }}
        style={{ width: "100%", height: "100%", background: "#ffffff", touchAction: "none" }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          preserveDrawingBuffer: true,
          alpha: true,
        }}
      >
        {/* White background color */}
        <color attach="background" args={["#ffffff"]} />

        {/* Brighter lighting for white background */}
        <ambientLight intensity={0.8} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.3} />
        <directionalLight position={[0, 5, 5]} intensity={0.6} />
        <directionalLight position={[0, -5, 0]} intensity={0.3} />

        <Suspense fallback={<LoadingFallback />}>
          <Center>
            <BraceletRing items={items} maxSlots={maxSlots} debugOverrides={debugOverrides} />
          </Center>
          <Environment preset="apartment" />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          enableZoom={true}
          enablePan={false}
          minDistance={2.5}
          maxDistance={8}
          autoRotate={isAutoRotate}
          autoRotateSpeed={0.5}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_ROTATE,
          }}
          enableDamping={true}
          dampingFactor={0.1}
          rotateSpeed={0.8}
          zoomSpeed={1.2}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 1.5}
        />
      </Canvas>
    </div>
  );
};

// Preload all charm models for better performance
export const preloadAllModels = (items: (Charm | Bead)[]) => {
  items.forEach((item) => {
    const charm = item as Charm;
    if (charm.model3d) {
      useGLTF.preload(charm.model3d);
    }
  });
};
