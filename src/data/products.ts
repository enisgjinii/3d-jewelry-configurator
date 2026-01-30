import { Charm, Bead, ThreadSize, WristSize } from "@/types/configurator";

export const threadSizes: ThreadSize[] = [
  {
    id: "xs",
    name: "Petite",
    diameter: "15cm",
    price: 25,
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200&h=200&fit=crop",
  },
  {
    id: "s",
    name: "Small",
    diameter: "17cm",
    price: 28,
    image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=200&h=200&fit=crop",

  },
  {
    id: "m",
    name: "Medium",
    diameter: "19cm",
    price: 32,
    image: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=200&h=200&fit=crop",
  },
  {
    id: "l",
    name: "Large",
    diameter: "21cm",
    price: 35,
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=200&h=200&fit=crop",
  },
];

export const KOMPSOS_CHARM: Charm = {
  id: "kompsos-charm",
  name: "Kompsos",
  image: "/assets/images/charm.png", // Uses charm.png - the Kompsos logo/image
  model3d: "/models/Kompsos_Charm.glb", // 3D model for bracelet preview
  price: 0, // Included in base price
  category: "symbols",
  scaleMultiplier: 0.75,
  rotationOffset: [Math.PI, 0, 0],
  positionOffset: [0, 0, -0.03],
};

export const wristSizes: WristSize[] = [
  {
    id: "xxs",
    shopifyVariantId: "gid://shopify/ProductVariant/40170267705446",
    label: "XXS",
    cm: 15,
    maxSlots: 10,
  },
  {
    id: "xs",
    shopifyVariantId: "gid://shopify/ProductVariant/40170267705446",
    label: "XS",
    cm: 16,
    maxSlots: 11,
  },
  {
    id: "s",
    shopifyVariantId: "gid://shopify/ProductVariant/40170267705446",
    label: "S",
    cm: 17,
    maxSlots: 12,
  },
  {
    id: "m",
    shopifyVariantId: "gid://shopify/ProductVariant/40170267738214",
    label: "M",
    cm: 18,
    maxSlots: 13,
  },
  {
    id: "l",
    shopifyVariantId: "gid://shopify/ProductVariant/40170267738214",
    label: "L",
    cm: 19,
    maxSlots: 14,
  },
  {
    id: "xl",
    shopifyVariantId: "gid://shopify/ProductVariant/40170267738214",
    label: "XL",
    cm: 20,
    maxSlots: 15,
  },
];

export const charms: Charm[] = [
  // Flowers
  {
    id: "white-flower",
    name: "White Flower",
    image: "/assets/images/white_flower.png",
    model3d: "/models/Fixed/Flower_Charms_Enamel_v2_Fixed.glb",
    price: 6,
    category: "flowers",
    enamelColor: "#FFFFFF", // White
    rotationOffset: [0, -0.22689280275926285, 0],
    positionOffset: [0, 0, 0],
    scaleMultiplier: 0.7,
  },
  {
    id: "blue-flower",
    name: "Blue Flower",
    image: "/assets/images/blue_flower.png",
    model3d: "/models/Fixed/Flower_Charms_Enamel_v2_Fixed.glb",
    price: 6,
    category: "flowers",
    enamelColor: "#3B82F6", // Blue
    rotationOffset: [0, -0.22689280275926285, 0],
    positionOffset: [0, 0, 0],
    scaleMultiplier: 0.7,
  },
  {
    id: "pink-flower",
    name: "Pink Flower",
    image: "/assets/images/pink_flower.png",
    model3d: "/models/Fixed/Flower_Charms_Enamel_v2_Fixed.glb",
    price: 6,
    category: "flowers",
    enamelColor: "#EC4899", // Pink
    rotationOffset: [0, -0.22689280275926285, 0],
    positionOffset: [0, 0, 0],
    scaleMultiplier: 0.7,
  },
  {
    id: "purple-flower",
    name: "Purple Flower",
    image: "/assets/images/purple_flower.png",
    model3d: "/models/Fixed/Flower_Charms_Enamel_v2_Fixed.glb",
    price: 6,
    category: "flowers",
    enamelColor: "#8B5CF6", // Purple
    rotationOffset: [0, -0.22689280275926285, 0],
    positionOffset: [0, 0, 0],
    scaleMultiplier: 0.7,
  },
  {
    id: "orange-flower",
    name: "Orange Flower",
    image: "/assets/images/orange_flower.png",
    model3d: "/models/Fixed/Flower_Charms_Enamel_v2_Fixed.glb",
    price: 6,
    category: "flowers",
    enamelColor: "#F97316", // Orange
    rotationOffset: [0, -0.22689280275926285, 0],
    positionOffset: [0, 0, 0],
    scaleMultiplier: 0.7,
  },
  {
    id: "yellow-flower",
    name: "Yellow Flower",
    image: "/assets/images/yellow_flower.png",
    model3d: "/models/Fixed/Flower_Charms_Enamel_v2_Fixed.glb",
    price: 6,
    category: "flowers",
    enamelColor: "#EAB308", // Yellow
    rotationOffset: [0, -0.22689280275926285, 0],
    positionOffset: [0, 0, 0],
    scaleMultiplier: 0.7,
  },
  {
    id: "daisy-enamel",
    name: "Daisy Enamel",
    image: "/assets/images/white_flower.png",
    model3d: "/models/Daisy_Enamel.glb",
    price: 6,
    category: "flowers",
    scaleMultiplier: 0.7,
  },
  {
    id: "daisy-enamel-white",
    name: "Daisy Enamel White",
    image: "/assets/images/white_flower.png",
    model3d: "/models/Daisy Enamel White.glb",
    price: 6,
    category: "flowers",
    scaleMultiplier: 0.7,
  },
  {
    id: "daisy-silver",
    name: "Daisy Silver",
    image: "/assets/images/white_flower.png",
    model3d: "/models/Fixed/Daisy_Silver_Blue.glb",
    price: 6,
    category: "flowers",
    scaleMultiplier: 0.7,
  },
  {
    id: "clover",
    name: "Clover",
    image: "/assets/images/white_flower.png",
    model3d: "/models/Clover.glb",
    price: 6,
    category: "flowers",
    rotationOffset: [0, -0.4363323129985824, 0],
    positionOffset: [0, 0.1, 0],
    scaleMultiplier: 0.7,
  },

  // Symbols
  {
    id: "blue-eye",
    name: "Blue Eye",
    image: "/assets/images/blue_eye.png",
    model3d: "/models/Fixed/Eye_Circle_v2_Fixed.glb",
    price: 6,
    category: "symbols",
    rotationOffset: [0, 1.6231562043547263, 0],
    positionOffset: [0, 0.03, 0],
    scaleMultiplier: 0.7,
  },
  {
    id: "blue-eye-hand",
    name: "Blue Eye Hand",
    image: "/assets/images/blue_eye_hand.png",
    model3d: "/models/Fixed/Hamsa_Eye_V2_Fixed.glb",
    price: 6,
    category: "symbols",
    rotationOffset: [0.05235987755982996, -1.5009831567151233, 0],
    positionOffset: [-0.05, 0.01, 0.03],
    scaleMultiplier: 0.7,
  },
  {
    id: "eye",
    name: "Eye",
    image: "/assets/images/eye.png",
    model3d: "/models/Fixed/Eye_v2_Fixed.glb",
    price: 6,
    category: "symbols",
    rotationOffset: [0, 1.4835298641951802, 0],
    scaleMultiplier: 0.7,
  },
  {
    id: "moon",
    name: "Moon",
    image: "/assets/images/moon.png",
    model3d: "/models/Fixed/Moon_v2_Fixed.glb",
    price: 6,
    category: "symbols",
    scaleMultiplier: 0.7,
  },
  {
    id: "broken-heart",
    name: "Broken Heart",
    image: "/assets/images/broken-heart.png",
    model3d: "/models/HeartBreak_Enamel.glb",
    price: 6,
    category: "symbols",
    scaleMultiplier: 0.7,
  },
  {
    id: "hamsa",
    name: "Hamsa",
    image: "/assets/images/blue_eye_hand.png",
    model3d: "/models/Fixed/Hamsa_V2_Fixed.glb",
    price: 6,
    category: "symbols",
    rotationOffset: [0.05235987755982996, -1.5009831567151233, 0],
    positionOffset: [-0.05, 0.01, 0.03],
    scaleMultiplier: 0.7,
  },
  {
    id: "heart-5colors",
    name: "Heart 5 Colors",
    image: "/assets/images/broken-heart.png",
    model3d: "/models/Heart_5Colors.glb",
    price: 6,
    category: "symbols",
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0.07, 0.01],
    scaleMultiplier: 0.7,
  },
  {
    id: "heart-silver",
    name: "Heart Silver",
    image: "/assets/images/broken-heart.png",
    model3d: "/models/Heart_Silver.glb",
    price: 6,
    category: "symbols",
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0, -0.06],
    scaleMultiplier: 0.7,
  },
  {
    id: "peace",
    name: "Peace",
    image: "/assets/images/charm.png",
    model3d: "/models/Fixed/Peace_v2_Fixed.glb",
    price: 6,
    category: "symbols",
    scaleMultiplier: 0.7,
    rotationOffset: [0.17453292519943295, 2.1642082724729685, 0],
  },

  // Smiles
  {
    id: "smile",
    name: "Smile",
    image: "/assets/images/smile.png",
    model3d: "/models/Smiley.glb",
    price: 6,
    category: "pendants",
    scaleMultiplier: 0.7,
  },
  {
    id: "silver-smile",
    name: "Silver Smile",
    image: "/assets/images/silver-smile.png",
    model3d: "/models/Fixed/Smiley_Silver_v2_Fixed.glb",
    price: 6,
    category: "pendants",
    scaleMultiplier: 0.7,
  },
  {
    id: "yellow-smile",
    name: "Yellow Smile",
    image: "/assets/images/yellow_smile.png",
    model3d: "/models/Smiley.glb",
    price: 6,
    category: "pendants",
    scaleMultiplier: 0.7,
  },

  // Words
  {
    id: "love-wins",
    name: "Love Wins",
    image: "/assets/images/love_wins.png",
    model3d: "/models/Love_Wins.glb",
    price: 6,
    category: "pendants",
    scaleMultiplier: 0.7,
  },
  {
    id: "more-life",
    name: "More Life",
    image: "/assets/images/more_life.png",
    model3d: "/models/Fixed/More_Life_v2_Fixed.glb",
    price: 6,
    category: "pendants",
    scaleMultiplier: 0.7,
  },
];

export const beads: Bead[] = [];

export const categories = [
  { id: "all", name: "All" },
  { id: "flowers", name: "Flowers" },
  { id: "symbols", name: "Symbols" },
  { id: "pendants", name: "Pendants" },
];

export const beadTypes = [{ id: "all", name: "All" }];

export const BASE_PRICE = 6;
