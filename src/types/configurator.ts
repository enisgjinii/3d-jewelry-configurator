export interface Charm {
  id: string;
  shopifyVariantId?: string; // e.g. "gid://shopify/ProductVariant/..."
  name: string;
  image: string;
  model3d?: string; // Path to GLB 3D model file
  price: number;
  category: "flowers" | "letters" | "symbols" | "gemstones" | "pendants";
  soldOut?: boolean;
  salePrice?: number;
  color?: string;
  enamelColor?: string; // Hex color to apply to enamel mesh (polySurface28) for flower charms
  rotationOffset?: [number, number, number]; // [x, y, z] rotation offset in radians for 3D display
  positionOffset?: [number, number, number]; // [x, y, z] position offset for 3D display
  scaleMultiplier?: number; // Scale multiplier for 3D display (default 1.0)
}

export interface Bead {
  id: string;
  shopifyVariantId?: string;
  name: string;
  image: string;
  price: number;
  type: "glass" | "enamelled" | "rondelle";
  soldOut?: boolean;
  salePrice?: number;
  color?: string;
}

export interface WristSize {
  id: string;
  shopifyVariantId?: string;
  label: string;
  cm: number;
  maxSlots: number;
}

export interface ThreadSize {
  id: string;
  shopifyVariantId?: string;
  name: string;
  diameter: string;
  price: number;
  image: string;
}

export interface BraceletConfig {
  thread: ThreadSize | null;
  charms: Charm[];
  beads: Bead[];
  wristSize: WristSize | null;
  totalPrice: number;
}

export interface SlotPosition {
  index: number;
  angle: number;
  x: number;
  y: number;
}

export type ProductType = "charm" | "bead";
export type Product = Charm | Bead;
