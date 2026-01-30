import { Suspense, useMemo, useRef, memo, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Center, View, Preload, PerspectiveCamera } from "@react-three/drei";
import { Charm } from "@/types/configurator";
import * as THREE from "three";

// ============================================
// MOBILE-OPTIMIZED 3D THUMBNAILS
// ============================================
// - Uses static images on mobile for performance
// - Uses View-based 3D on desktop with shared WebGL context

// Hook to detect mobile devices
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(true); // Default to mobile for SSR

  useEffect(() => {
    const checkMobile = () => {
      const width = window.innerWidth;
      const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
      setIsMobile(width < 768 || isTouchDevice);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return isMobile;
}

// Shared lighting component - bright lights for top-down view
function CommonLighting() {
  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[0, 10, 0]} intensity={2} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <directionalLight position={[-5, 5, 5]} intensity={1} />
      <directionalLight position={[0, 5, -5]} intensity={0.8} />
      <pointLight position={[0, 3, 0]} intensity={1} />
    </>
  );
}

// Spinning charm model
const CharmModel = memo(({ modelPath, enamelColor }: { modelPath: string; enamelColor?: string }) => {
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef<THREE.Group>(null);

  const clonedScene = useMemo(() => {
    const cloned = scene.clone();
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = maxDim > 0 ? 2.2 / maxDim : 1;
    cloned.scale.setScalar(scale);
    const center = new THREE.Vector3();
    box.getCenter(center);
    cloned.position.sub(center.multiplyScalar(scale));

    // Special offset for Clover model
    if (modelPath.includes("Clover")) {
      cloned.position.y -= 0.3; // Adjust Y to center properly
    }

    // Apply enamel color to polySurface28 mesh if specified
    if (enamelColor) {
      cloned.traverse((child) => {
        if ((child as THREE.Mesh).isMesh && child.name === "polySurface28") {
          const mesh = child as THREE.Mesh;
          if (mesh.material) {
            const newMaterial = (mesh.material as THREE.MeshStandardMaterial).clone();
            newMaterial.color = new THREE.Color(enamelColor);
            mesh.material = newMaterial;
          }
        }
      });
    }

    return cloned;
  }, [scene, modelPath, enamelColor]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
});

CharmModel.displayName = "CharmModel";

// Loading spinner
function LoadingSpinner() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) ref.current.rotation.z = state.clock.elapsedTime * 3;
  });
  return (
    <mesh ref={ref}>
      <ringGeometry args={[0.3, 0.4, 6]} />
      <meshBasicMaterial color="#6366f1" />
    </mesh>
  );
}

// ============================================
// 3D THUMBNAIL COMPONENT
// ============================================
interface Charm3DThumbnailProps {
  charm: Charm;
  size?: number;
}

export const Charm3DThumbnail = memo(({ charm, size = 80 }: Charm3DThumbnailProps) => {
  const trackRef = useRef<HTMLDivElement>(null!);
  const [isVisible, setIsVisible] = useState(false);
  const isMobile = useIsMobile();

  // Track visibility for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), {
      threshold: 0.1,
      rootMargin: "100px",
    });
    if (trackRef.current) observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, []);

  // If no 3D model, show static image
  if (!charm.model3d) {
    return (
      <div ref={trackRef} style={{ width: size, height: size }} className="mx-auto relative">
        <img
          src={charm.image}
          alt={charm.name}
          className="w-full h-full object-contain"
          loading="lazy"
        />
      </div>
    );
  }

  // MOBILE: Use individual Canvas for each thumbnail (simpler, works without View.Port)
  if (isMobile) {
    return (
      <div
        ref={trackRef}
        style={{ width: size, height: size }}
        className="mx-auto relative bg-gradient-to-br from-slate-50 to-white rounded-lg border border-slate-200"
      >
        {isVisible && (
          <Canvas
            className="!absolute !inset-0"
            camera={{ position: [0, 3.32, 0], rotation: [-Math.PI / 2, 0, 0], fov: 50 }}
            dpr={1}
            gl={{
              antialias: false,
              alpha: true,
              powerPreference: "low-power",
            }}
          >
            <CommonLighting />
            <Suspense fallback={<LoadingSpinner />}>
              <Center>
                <CharmModel modelPath={charm.model3d} enamelColor={charm.enamelColor} />
              </Center>
            </Suspense>
          </Canvas>
        )}
        <div className="absolute bottom-0.5 right-0.5 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center z-10">
          <span className="text-[7px] text-white font-bold">3D</span>
        </div>
      </div>
    );
  }

  // DESKTOP: Use 3D with View component (shared canvas)
  return (
    <div
      ref={trackRef}
      style={{ width: size, height: size }}
      className="mx-auto relative bg-gradient-to-br from-slate-50 to-white rounded-lg border border-slate-200"
    >
      <View className="absolute inset-0">
        <PerspectiveCamera makeDefault position={[0, 3.32, 0]} rotation={[-1.57, 0, 0]} fov={50} />
        <CommonLighting />
        <Suspense fallback={<LoadingSpinner />}>
          {isVisible && (
            <Center>
              <CharmModel modelPath={charm.model3d} enamelColor={charm.enamelColor} />
            </Center>
          )}
        </Suspense>
      </View>

      <div className="absolute bottom-0.5 right-0.5 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center z-10">
        <span className="text-[7px] text-white font-bold">3D</span>
      </div>
    </div>
  );
});

Charm3DThumbnail.displayName = "Charm3DThumbnail";

// ============================================
// SHARED CANVAS PROVIDER
// ============================================
interface SharedCanvasProviderProps {
  children: React.ReactNode;
}

export const SharedCanvasProvider = ({ children }: SharedCanvasProviderProps) => {
  const containerRef = useRef<HTMLDivElement>(null!);
  const isMobile = useIsMobile();

  // On mobile, skip the Canvas entirely for maximum performance
  if (isMobile) {
    return <>{children}</>;
  }

  return (
    <div ref={containerRef} className="relative w-full h-full">
      {children}

      {/* Single shared Canvas - all Views render here (desktop only) */}
      <Canvas
        className="!fixed !inset-0 pointer-events-none"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex: 1,
        }}
        eventSource={containerRef}
        eventPrefix="client"
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <View.Port />
        <Preload all />
      </Canvas>
    </div>
  );
};

// Export as Preview3DProvider for compatibility
export const Preview3DProvider = SharedCanvasProvider;

// Legacy exports
export const usePreview3D = () => ({
  hoveredCharm: null,
  setHoveredCharm: () => {},
  previewPosition: { x: 0, y: 0 },
  setPreviewPosition: () => {},
});
export const preload3DThumbnails = () => {};
