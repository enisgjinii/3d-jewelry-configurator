import { Charm, Bead, ThreadSize, WristSize } from "@/types/configurator";

export const threadSizes: ThreadSize[] = [
  {
    id: "xs",
    name: "Petite",
    diameter: "15cm",
    price: 25,
    image:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200&h=200&fit=crop",
  },
  {
    id: "s",
    name: "Small",
    diameter: "17cm",
    price: 28,
    image:
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=200&h=200&fit=crop",
  },
  {
    id: "m",
    name: "Medium",
    diameter: "19cm",
    price: 32,
    image:
      "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=200&h=200&fit=crop",
  },
  {
    id: "l",
    name: "Large",
    diameter: "21cm",
    price: 35,
    image:
      "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=200&h=200&fit=crop",
  },
];

export const KOMPSOS_CHARM: Charm = {
  id: "kompsos-charm",
  name: "Kompsos",
  image: "/assets/images/kompsos_charm.png", // Placeholder path, waiting for actual image
  price: 0, // Included in base price
  category: "symbols",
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
    price: 6,
    category: "flowers",
  },
  {
    id: "blue-flower",
    name: "Blue Flower",
    image: "/assets/images/blue_flower.png",
    price: 6,
    category: "flowers",
  },
  {
    id: "pink-flower",
    name: "Pink Flower",
    image: "/assets/images/pink_flower.png",
    price: 6,
    category: "flowers",
  },
  {
    id: "purple-flower",
    name: "Purple Flower",
    image: "/assets/images/purple_flower.png",
    price: 6,
    category: "flowers",
  },
  {
    id: "orange-flower",
    name: "Orange Flower",
    image: "/assets/images/orange_flower.png",
    price: 6,
    category: "flowers",
  },
  {
    id: "yellow-flower",
    name: "Yellow Flower",
    image: "/assets/images/yellow_flower.png",
    price: 6,
    category: "flowers",
  },

  // Symbols
  {
    id: "blue-eye",
    name: "Blue Eye",
    image: "/assets/images/blue_eye.png",
    price: 6,
    category: "symbols",
  },
  {
    id: "blue-eye-hand",
    name: "Blue Eye Hand",
    image: "/assets/images/blue_eye_hand.png",
    price: 6,
    category: "symbols",
  },
  {
    id: "eye",
    name: "Eye",
    image: "/assets/images/eye.png",
    price: 6,
    category: "symbols",
  },
  {
    id: "moon",
    name: "Moon",
    image: "/assets/images/moon.png",
    price: 6,
    category: "symbols",
  },
  {
    id: "broken-heart",
    name: "Broken Heart",
    image: "/assets/images/broken-heart.png",
    price: 6,
    category: "symbols",
  },
  {
    id: "charm",
    name: "Charm",
    image: "/assets/images/charm.png",
    price: 6,
    category: "symbols",
  },

  // Smiles
  {
    id: "smile",
    name: "Smile",
    image: "/assets/images/smile.png",
    price: 6,
    category: "pendants",
  },
  {
    id: "silver-smile",
    name: "Silver Smile",
    image: "/assets/images/silver-smile.png",
    price: 6,
    category: "pendants",
  },
  {
    id: "yellow-smile",
    name: "Yellow Smile",
    image: "/assets/images/yellow_smile.png",
    price: 6,
    category: "pendants",
  },

  // Words
  {
    id: "love-wins",
    name: "Love Wins",
    image: "/assets/images/love_wins.png",
    price: 6,
    category: "pendants",
  },
  {
    id: "more-life",
    name: "More Life",
    image: "/assets/images/more_life.png",
    price: 6,
    category: "pendants",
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
