import { Suspense, useMemo, useRef, memo, createContext, useContext, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Center, View, Environment, Preload, OrbitControls, Html, PerspectiveCamera } from "@react-three/drei";
import { Charm } from "@/types/configurator";
import * as THREE from "three";

// ============================================
// VIEW-BASED 3D GRID WITH SHARED CANVAS
// ============================================

// Camera Debug - shows position values you can copy
function CameraDebug() {
    const { camera } = useThree();
    const [pos, setPos] = useState({ x: 0, y: 0, z: 0 });
    const [rot, setRot] = useState({ x: 0, y: 0, z: 0 });

    useFrame(() => {
        setPos({
            x: Math.round(camera.position.x * 100) / 100,
            y: Math.round(camera.position.y * 100) / 100,
            z: Math.round(camera.position.z * 100) / 100
        });
        setRot({
            x: Math.round(camera.rotation.x * 100) / 100,
            y: Math.round(camera.rotation.y * 100) / 100,
            z: Math.round(camera.rotation.z * 100) / 100
        });
    });

    const copyValues = () => {
        const text = `position: [${pos.x}, ${pos.y}, ${pos.z}], rotation: [${rot.x}, ${rot.y}, ${rot.z}]`;
        navigator.clipboard.writeText(text);
        alert('Copied: ' + text);
    };

    return (
        <Html position={[0, -1.5, 0]} center>
            <div
                className="bg-black/80 text-white text-[10px] p-2 rounded cursor-pointer whitespace-nowrap"
                onClick={copyValues}
            >
                <div>pos: [{pos.x}, {pos.y}, {pos.z}]</div>
                <div>rot: [{rot.x}, {rot.y}, {rot.z}]</div>
                <div className="text-green-400 text-center mt-1">Click to copy</div>
            </div>
        </Html>
    );
}

// Shared lighting component - bright lights for top-down view
function CommonLighting() {
    return (
        <>
            {/* Strong ambient for base illumination */}
            <ambientLight intensity={1.5} />
            {/* Main light from above (matching camera direction) */}
            <directionalLight position={[0, 10, 0]} intensity={2} />
            {/* Fill lights from sides */}
            <directionalLight position={[5, 5, 5]} intensity={1} />
            <directionalLight position={[-5, 5, 5]} intensity={1} />
            <directionalLight position={[0, 5, -5]} intensity={0.8} />
            {/* Point light for extra brightness */}
            <pointLight position={[0, 3, 0]} intensity={1} />
        </>
    );
}

// Spinning charm model
const CharmModel = memo(({ modelPath }: { modelPath: string }) => {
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
        return cloned;
    }, [scene]);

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

CharmModel.displayName = 'CharmModel';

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
// 3D THUMBNAIL - Creates a View portal
// ============================================
interface Charm3DThumbnailProps {
    charm: Charm;
    size?: number;
}

export const Charm3DThumbnail = memo(({ charm, size = 80 }: Charm3DThumbnailProps) => {
    const trackRef = useRef<HTMLDivElement>(null!);
    const [isVisible, setIsVisible] = useState(false);

    // Track visibility for lazy loading
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => setIsVisible(entry.isIntersecting),
            { threshold: 0.1, rootMargin: '100px' }
        );
        if (trackRef.current) observer.observe(trackRef.current);
        return () => observer.disconnect();
    }, []);

    // Fallback to image if no 3D model
    if (!charm.model3d) {
        return (
            <div ref={trackRef} style={{ width: size, height: size }} className="mx-auto">
                <img src={charm.image} alt={charm.name} className="w-full h-full object-contain" />
            </div>
        );
    }

    return (
        <div
            ref={trackRef}
            style={{ width: size, height: size }}
            className="mx-auto relative bg-gradient-to-br from-slate-50 to-white rounded-lg border border-slate-200"
        >
            {/* View component - renders into shared Canvas */}
            <View className="absolute inset-0">
                {/* Camera positioned from top-down view */}
                <PerspectiveCamera
                    makeDefault
                    position={[0, 3.32, 0]}
                    rotation={[-1.57, 0, 0]}
                    fov={50}
                />
                <CommonLighting />
                <Suspense fallback={<LoadingSpinner />}>
                    {isVisible && (
                        <Center>
                            <CharmModel modelPath={charm.model3d} />
                        </Center>
                    )}
                </Suspense>
            </View>

            {/* 3D badge */}
            <div className="absolute bottom-0.5 right-0.5 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center z-10">
                <span className="text-[7px] text-white font-bold">3D</span>
            </div>
        </div>
    );
});

Charm3DThumbnail.displayName = 'Charm3DThumbnail';

// ============================================
// SHARED CANVAS PROVIDER
// ============================================
// This MUST wrap the entire app to provide the shared WebGL context
// All View components render into this single Canvas

interface SharedCanvasProviderProps {
    children: React.ReactNode;
}

export const SharedCanvasProvider = ({ children }: SharedCanvasProviderProps) => {
    const containerRef = useRef<HTMLDivElement>(null!);

    return (
        <div ref={containerRef} className="relative w-full h-full">
            {children}

            {/* Single shared Canvas - all Views render here */}
            <Canvas
                className="!fixed !inset-0 pointer-events-none"
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    pointerEvents: 'none',
                    zIndex: 1
                }}
                eventSource={containerRef}
                eventPrefix="client"
                camera={{ position: [0, 0, 5], fov: 50 }}
                dpr={[1, 1.5]}
                gl={{
                    antialias: true,
                    alpha: true,
                    powerPreference: 'high-performance'
                }}
            >
                {/* Render all View portals here */}
                <View.Port />
                <Preload all />
            </Canvas>
        </div>
    );
};

// Export as Preview3DProvider for compatibility
export const Preview3DProvider = SharedCanvasProvider;

// Legacy exports
export const usePreview3D = () => ({ hoveredCharm: null, setHoveredCharm: () => { }, previewPosition: { x: 0, y: 0 }, setPreviewPosition: () => { } });
export const preload3DThumbnails = () => { };
