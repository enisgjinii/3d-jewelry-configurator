import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, Center, Html } from "@react-three/drei";
import { Charm, Bead, WristSize } from "@/types/configurator";
import { KOMPSOS_CHARM } from "@/data/products";
import * as THREE from "three";

interface BraceletPreview3DProps {
    items: (Charm | Bead)[];
    wristSize: WristSize | null;
    maxSlots: number;
}

function CharmModel({
    modelPath,
    position,
    rotation
}: {
    modelPath: string;
    position: [number, number, number];
    rotation: [number, number, number];
}) {
    const { scene } = useGLTF(modelPath);

    const clonedScene = useMemo(() => {
        return scene.clone();
    }, [scene]);

    return (
        <primitive
            object={clonedScene}
            position={position}
            rotation={rotation}
            scale={1.5}
        />
    );
}

function LoadingFallback() {
    return (
        <Html center>
            <div className="animate-pulse text-white text-sm">Loading...</div>
        </Html>
    );
}

function BraceletRing({
    items,
    maxSlots
}: {
    items: (Charm | Bead)[];
    maxSlots: number
}) {
    const allItems = [
        { ...KOMPSOS_CHARM, isKompsos: true },
        ...items.map((item, i) => ({ ...item, isKompsos: false, originalIndex: i })),
    ];

    const totalPositions = (maxSlots || 12) + 1;
    const angleStep = (2 * Math.PI) / totalPositions;
    const radius = 2;

    // Create the bracelet ring geometry
    const ringGeometry = useMemo(() => {
        return new THREE.TorusGeometry(radius, 0.05, 16, 100);
    }, [radius]);

    return (
        <group>
            {/* Bracelet Ring */}
            <mesh geometry={ringGeometry} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.2} />
            </mesh>

            {/* Charm Models */}
            {allItems.map((item, index) => {
                const charm = item as Charm;
                if (!charm.model3d) return null;

                const angle = (index * angleStep) - Math.PI / 2;
                const x = Math.cos(angle) * radius;
                const z = Math.sin(angle) * radius;

                return (
                    <Suspense fallback={<LoadingFallback />} key={`${charm.id}-${index}`}>
                        <CharmModel
                            modelPath={charm.model3d}
                            position={[x, 0, z]}
                            rotation={[0, -angle + Math.PI / 2, 0]}
                        />
                    </Suspense>
                );
            })}
        </group>
    );
}

export const BraceletPreview3D = ({
    items,
    wristSize,
    maxSlots,
}: BraceletPreview3DProps) => {
    return (
        <div className="w-full h-[400px] rounded-xl overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800">
            <Canvas
                camera={{ position: [0, 3, 5], fov: 50 }}
                style={{ width: "100%", height: "100%" }}
            >
                <ambientLight intensity={0.5} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
                <pointLight position={[-10, -10, -10]} intensity={0.5} />

                <Suspense fallback={<LoadingFallback />}>
                    <Center>
                        <BraceletRing items={items} maxSlots={maxSlots} />
                    </Center>
                    <Environment preset="city" />
                </Suspense>

                <OrbitControls
                    enableZoom={true}
                    enablePan={false}
                    minDistance={3}
                    maxDistance={10}
                    autoRotate
                    autoRotateSpeed={1}
                />
            </Canvas>
        </div>
    );
};

// Preload all charm models
export const preloadAllModels = (items: (Charm | Bead)[]) => {
    items.forEach((item) => {
        const charm = item as Charm;
        if (charm.model3d) {
            useGLTF.preload(charm.model3d);
        }
    });
};
