import * as THREE from "three";
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from "three-mesh-bvh";

/**
 * Metadata extracted from a 3D charm model
 */
export interface CharmModelMetadata {
    /** Bounding box dimensions */
    boundingBox: { width: number; height: number; depth: number };
    /** Center offset for proper positioning */
    centerOffset: THREE.Vector3;
    /** Attachment point for connecting to bracelet (if detected) */
    attachmentPoint: THREE.Vector3 | null;
    /** Detected hole axis direction (model/world space) */
    holeAxis: THREE.Vector3 | null;
    /** Confidence score for detected hole */
    holeConfidence: number;
    /** Optimal scale factor to normalize the model */
    optimalScale: number;
    /** Arc width this charm needs on the bracelet */
    arcWidth: number;
}

/**
 * Position data for placing a charm on the bracelet
 */
export interface CharmPosition {
    /** Position in 3D space */
    position: THREE.Vector3;
    /** Rotation to face outward from bracelet center */
    rotation: THREE.Euler;
    /** Angle on the bracelet circle */
    angle: number;
    /** Scale factor for the model */
    scale: number;
}

// Target size for normalized charms
const TARGET_CHARM_SIZE = 0.5;

// Padding between charms (in radians)
const CHARM_PADDING = 0.08;

// Attachment point mesh name patterns
const ATTACHMENT_PATTERNS = [
    "attachment",
    "connector",
    "hook",
    "anchor",
    "mount",
    "ring",
    "loop",
];

type AxisSpec = {
    axis: THREE.Vector3;
    axisIndex: 0 | 1 | 2;
    uIndex: 0 | 1 | 2;
    vIndex: 0 | 1 | 2;
};

const AXES: AxisSpec[] = [
    { axis: new THREE.Vector3(1, 0, 0), axisIndex: 0, uIndex: 1, vIndex: 2 },
    { axis: new THREE.Vector3(0, 1, 0), axisIndex: 1, uIndex: 0, vIndex: 2 },
    { axis: new THREE.Vector3(0, 0, 1), axisIndex: 2, uIndex: 0, vIndex: 1 },
];

// Enable BVH-accelerated raycasting (huge speedup for repeated ray tests)
// Safe to apply globally in app runtime.
const meshPrototype = THREE.Mesh.prototype as unknown as {
    raycast: typeof acceleratedRaycast;
};
meshPrototype.raycast = acceleratedRaycast;

type BVHGeometry = THREE.BufferGeometry & {
    boundsTree?: unknown;
    computeBoundsTree?: typeof computeBoundsTree;
    disposeBoundsTree?: typeof disposeBoundsTree;
};

function lerp(a: number, b: number, t: number) {
    return a + (b - a) * t;
}

function floodFillOutside(empty: Uint8Array, width: number, height: number): Uint8Array {
    // empty=1 means empty, 0 means solid
    const outside = new Uint8Array(width * height);
    const queue: number[] = [];
    const push = (x: number, y: number) => {
        const idx = y * width + x;
        if (outside[idx] || !empty[idx]) return;
        outside[idx] = 1;
        queue.push(idx);
    };

    for (let x = 0; x < width; x++) {
        push(x, 0);
        push(x, height - 1);
    }
    for (let y = 0; y < height; y++) {
        push(0, y);
        push(width - 1, y);
    }

    while (queue.length) {
        const idx = queue.pop()!;
        const x = idx % width;
        const y = (idx / width) | 0;
        if (x > 0) push(x - 1, y);
        if (x < width - 1) push(x + 1, y);
        if (y > 0) push(x, y - 1);
        if (y < height - 1) push(x, y + 1);
    }

    return outside;
}

function findLargestInsideRegion(inside: Uint8Array, width: number, height: number) {
    // inside=1 means candidate inside-hole empty cell
    const visited = new Uint8Array(width * height);
    let bestCount = 0;
    let bestSumU = 0;
    let bestSumV = 0;

    const queue: number[] = [];
    const push = (idx: number) => {
        if (visited[idx] || !inside[idx]) return;
        visited[idx] = 1;
        queue.push(idx);
    };

    for (let start = 0; start < inside.length; start++) {
        if (!inside[start] || visited[start]) continue;

        let count = 0;
        let sumU = 0;
        let sumV = 0;

        push(start);
        while (queue.length) {
            const idx = queue.pop()!;
            const x = idx % width;
            const y = (idx / width) | 0;

            count++;
            sumU += x + 0.5;
            sumV += y + 0.5;

            if (x > 0) push(idx - 1);
            if (x < width - 1) push(idx + 1);
            if (y > 0) push(idx - width);
            if (y < height - 1) push(idx + width);
        }

        if (count > bestCount) {
            bestCount = count;
            bestSumU = sumU;
            bestSumV = sumV;
        }
    }

    return {
        cellCount: bestCount,
        meanU: bestCount > 0 ? bestSumU / bestCount : 0,
        meanV: bestCount > 0 ? bestSumV / bestCount : 0,
    };
}

function detectThroughHole(scene: THREE.Object3D, box: THREE.Box3) {
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const raycaster = new THREE.Raycaster();

    // Build BVHs once per geometry to accelerate raycasts
    scene.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const geom = obj.geometry as BVHGeometry;
        if (!geom) return;
        if (!geom.boundsTree) {
            geom.computeBoundsTree = computeBoundsTree;
            geom.disposeBoundsTree = disposeBoundsTree;
            geom.computeBoundsTree();
        }
    });

    const sampleAxis = (spec: AxisSpec, grid: number) => {
        const minU = box.min.getComponent(spec.uIndex);
        const maxU = box.max.getComponent(spec.uIndex);
        const minV = box.min.getComponent(spec.vIndex);
        const maxV = box.max.getComponent(spec.vIndex);
        const axisCoord = center.getComponent(spec.axisIndex);
        const far = size.getComponent(spec.axisIndex) * 3 + 1e-3;

        const solid = new Uint8Array(grid * grid);
        const empty = new Uint8Array(grid * grid);

        let solidCount = 0;

        // First pass: projection occupancy via raycast along axis
        for (let j = 0; j < grid; j++) {
            const v = lerp(minV, maxV, (j + 0.5) / grid);
            for (let i = 0; i < grid; i++) {
                const u = lerp(minU, maxU, (i + 0.5) / grid);

                const p = new THREE.Vector3();
                p.setComponent(spec.axisIndex, axisCoord);
                p.setComponent(spec.uIndex, u);
                p.setComponent(spec.vIndex, v);

                const origin = p.clone().addScaledVector(spec.axis, -far);
                raycaster.set(origin, spec.axis);
                raycaster.far = far * 2;
                (raycaster as THREE.Raycaster & { firstHitOnly?: boolean }).firstHitOnly = true;

                const hits = raycaster.intersectObject(scene, true);
                const idx = j * grid + i;

                if (hits.length > 0) {
                    solid[idx] = 1;
                    solidCount++;
                } else {
                    empty[idx] = 1;
                }
            }
        }

        if (solidCount < grid * grid * 0.05) {
            return null;
        }

        // Determine "inside" empty regions (holes) by excluding border-connected empty space
        const outside = floodFillOutside(empty, grid, grid);
        const inside = new Uint8Array(grid * grid);
        let insideCount = 0;
        for (let k = 0; k < inside.length; k++) {
            if (empty[k] && !outside[k]) {
                inside[k] = 1;
                insideCount++;
            }
        }

        if (insideCount < 6) return null;

        const region = findLargestInsideRegion(inside, grid, grid);
        if (region.cellCount < 6) return null;

        const holeAreaRatio = region.cellCount / (grid * grid);
        const solidAreaRatio = solidCount / (grid * grid);
        const confidence = holeAreaRatio / Math.max(1e-6, solidAreaRatio);

        // Filter out degenerate cases: hole too tiny or too huge
        if (holeAreaRatio < 0.002 || holeAreaRatio > 0.35) return null;

        const uAt = lerp(minU, maxU, region.meanU / grid);
        const vAt = lerp(minV, maxV, region.meanV / grid);

        const holeCenter = new THREE.Vector3();
        holeCenter.setComponent(spec.axisIndex, axisCoord);
        holeCenter.setComponent(spec.uIndex, uAt);
        holeCenter.setComponent(spec.vIndex, vAt);

        return {
            axis: spec.axis.clone(),
            center: holeCenter,
            confidence,
        };
    };

    // Coarse-to-fine: cheap coarse scan over axes, then refine only best axis.
    const coarseGrid = 17;
    const fineGrid = 33;

    let bestAxis: AxisSpec | null = null;
    let bestCoarse: { axis: THREE.Vector3; center: THREE.Vector3; confidence: number } | null = null;

    for (const spec of AXES) {
        const candidate = sampleAxis(spec, coarseGrid);
        if (!candidate) continue;
        if (!bestCoarse || candidate.confidence > bestCoarse.confidence) {
            bestCoarse = candidate;
            bestAxis = spec;
        }
    }

    if (!bestAxis || !bestCoarse) return null;

    const refined = sampleAxis(bestAxis, fineGrid);
    return refined ?? bestCoarse;
}

/**
 * Analyze a loaded GLB scene to extract charm metadata
 */
export function analyzeModelGeometry(scene: THREE.Object3D): CharmModelMetadata {
    // Calculate bounding box
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    // Calculate optimal scale
    const maxDim = Math.max(size.x, size.y, size.z);
    const optimalScale = maxDim > 0 ? TARGET_CHARM_SIZE / maxDim : 1;

    // Detect attachment point by searching for named meshes first
    let attachmentPoint: THREE.Vector3 | null = null;
    let holeAxis: THREE.Vector3 | null = null;
    let holeConfidence = 0;
    scene.updateMatrixWorld(true);

    scene.traverse((child) => {
        if (attachmentPoint) return;

        if (child instanceof THREE.Mesh || child instanceof THREE.Object3D) {
            const name = child.name.toLowerCase();
            for (const pattern of ATTACHMENT_PATTERNS) {
                if (name.includes(pattern)) {
                    const worldPos = new THREE.Vector3();
                    (child as THREE.Object3D).getWorldPosition(worldPos);
                    attachmentPoint = worldPos.sub(center);
                    break;
                }
            }
        }
    });

    // Geometric through-hole detection is expensive; only run when we *don't* have an explicit anchor.
    if (!attachmentPoint) {
        // This finds the *axis* and *center* of a real tunnel-like hole (e.g. for elastic band).
        const hole = detectThroughHole(scene, box);
        if (hole && hole.confidence > 0.06) {
            attachmentPoint = hole.center.clone().sub(center);
            holeAxis = hole.axis.clone().normalize();
            holeConfidence = hole.confidence;
        }
    }

    // Fallback: geometric center
    if (!attachmentPoint) {
        attachmentPoint = new THREE.Vector3(0, 0, 0);
    }

    // Calculate arc width (use the wider of width or depth for radial placement)
    const arcWidth = Math.max(size.x, size.z) * optimalScale;

    return {
        boundingBox: { width: size.x, height: size.y, depth: size.z },
        centerOffset: center,
        attachmentPoint,
        holeAxis,
        holeConfidence,
        optimalScale,
        arcWidth,
    };
}

/**
 * Calculate positions for all charms on the bracelet
 * Uses dynamic spacing based on actual model widths
 */
export function calculateCharmPositions(
    charmsMetadata: (CharmModelMetadata | null)[],
    braceletRadius: number,
    totalSlots: number
): CharmPosition[] {
    const positions: CharmPosition[] = [];

    if (charmsMetadata.length === 0) {
        return positions;
    }

    // Calculate total arc needed for all charms
    let totalArcNeeded = 0;
    const arcWidths: number[] = [];

    for (const metadata of charmsMetadata) {
        // Use default width for charms without metadata
        const arcWidth = metadata?.arcWidth ?? TARGET_CHARM_SIZE;
        arcWidths.push(arcWidth);
        // Convert arc width to angle: angle = arcWidth / radius
        totalArcNeeded += arcWidth / braceletRadius + CHARM_PADDING;
    }

    // Available arc is the full circle (2π)
    const availableArc = 2 * Math.PI;

    // Determine spacing strategy
    let useEvenDistribution = false;
    let extraPadding = 0;

    if (totalArcNeeded < availableArc * 0.7) {
        // If charms don't fill 70% of bracelet, distribute evenly with extra spacing
        useEvenDistribution = true;
        extraPadding = (availableArc - totalArcNeeded) / charmsMetadata.length;
    }

    // Calculate positions
    let currentAngle = -Math.PI / 2; // Start at top

    for (let i = 0; i < charmsMetadata.length; i++) {
        const metadata = charmsMetadata[i];
        const arcWidth = arcWidths[i];
        const angularWidth = arcWidth / braceletRadius;

        // Move to center of this charm's space
        const halfAngular = angularWidth / 2;
        currentAngle += halfAngular;

        // Calculate 3D position on the bracelet ring
        const x = Math.cos(currentAngle) * braceletRadius;
        const z = Math.sin(currentAngle) * braceletRadius;

        // Base Y position is on the ring (0), adjust by attachment point if available
        let y = 0;
        if (metadata?.attachmentPoint) {
            // Offset so the attachment point sits on the bracelet
            y = -metadata.attachmentPoint.y * (metadata?.optimalScale ?? 1);
        }

        // Calculate rotation to face outward
        // The model should face away from the center of the bracelet
        const outwardAngle = currentAngle + Math.PI / 2;

        positions.push({
            position: new THREE.Vector3(x, y, z),
            rotation: new THREE.Euler(0, -currentAngle + Math.PI / 2, 0),
            angle: currentAngle,
            scale: metadata?.optimalScale ?? 1,
        });

        // Move past this charm and add padding
        currentAngle += halfAngular + CHARM_PADDING;
        if (useEvenDistribution) {
            currentAngle += extraPadding;
        }
    }

    return positions;
}

/**
 * Get rotation for a charm to face outward from the bracelet
 */
export function getOutwardRotation(angle: number): THREE.Euler {
    // Rotate to face away from center
    // The charm's "front" should point outward (radially)
    return new THREE.Euler(0, -angle + Math.PI / 2, 0);
}

/**
 * Create a cache key for a charm model
 */
export function getCharmCacheKey(charmId: string, modelPath: string): string {
    return `${charmId}:${modelPath}`;
}
