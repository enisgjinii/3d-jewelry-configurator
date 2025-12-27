import * as THREE from "three";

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

    // Detect attachment point by searching for named meshes
    let attachmentPoint: THREE.Vector3 | null = null;
    scene.traverse((child) => {
        if (attachmentPoint) return; // Already found

        if (child instanceof THREE.Mesh || child instanceof THREE.Object3D) {
            const name = child.name.toLowerCase();
            for (const pattern of ATTACHMENT_PATTERNS) {
                if (name.includes(pattern)) {
                    // Use the position of this mesh as the attachment point
                    const worldPos = new THREE.Vector3();
                    child.getWorldPosition(worldPos);
                    attachmentPoint = worldPos.sub(center);
                    break;
                }
            }
        }
    });

    // If no attachment point found, use bottom center of bounding box
    if (!attachmentPoint) {
        attachmentPoint = new THREE.Vector3(0, -size.y / 2, 0);
    }

    // Calculate arc width (use the wider of width or depth for radial placement)
    const arcWidth = Math.max(size.x, size.z) * optimalScale;

    return {
        boundingBox: { width: size.x, height: size.y, depth: size.z },
        centerOffset: center,
        attachmentPoint,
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
