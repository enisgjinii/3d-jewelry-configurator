import { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, Center, PresentationControls } from "@react-three/drei";
import { Charm } from "@/types/configurator";

interface CharmModel3DProps {
    charm: Charm;
    size?: number | string;
}

function Model({ modelPath }: { modelPath: string }) {
    const { scene } = useGLTF(modelPath);
    const ref = useRef(null);

    return (
        <Center>
            <primitive
                ref={ref}
                object={scene.clone()}
                scale={1}
            />
        </Center>
    );
}

export const CharmModel3D = ({ charm, size = 64 }: CharmModel3DProps) => {
    if (!charm.model3d) {
        // Fallback to image if no 3D model
        return (
            <img
                src={charm.image}
                alt={charm.name}
                className="w-full h-full object-contain pointer-events-none"
            />
        );
    }

    return (
        <div style={{ width: size, height: size }}>
            <Canvas
                camera={{ position: [0, 0, 5], fov: 45 }}
                style={{ background: "transparent" }}
            >
                <ambientLight intensity={0.7} />
                <directionalLight position={[5, 5, 5]} intensity={1} />
                <directionalLight position={[-5, -5, -5]} intensity={0.3} />

                <Suspense fallback={null}>
                    <PresentationControls
                        global
                        rotation={[0, 0, 0]}
                        polar={[-Math.PI / 4, Math.PI / 4]}
                        azimuth={[-Math.PI / 4, Math.PI / 4]}
                        snap={true}
                    >
                        <Model modelPath={charm.model3d} />
                    </PresentationControls>
                    <Environment preset="studio" />
                </Suspense>

                <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    autoRotate
                    autoRotateSpeed={2}
                />
            </Canvas>
        </div>
    );
};

// Preload models for better performance
export const preloadCharmModels = (charms: Charm[]) => {
    charms.forEach((charm) => {
        if (charm.model3d) {
            useGLTF.preload(charm.model3d);
        }
    });
};
