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

export const wristSizes: WristSize[] = [
  { id: "xxs", label: "XXS", cm: 15 },
  { id: "xs", label: "XS", cm: 16 },
  { id: "s", label: "S", cm: 17 },
  { id: "m", label: "M", cm: 18 },
  { id: "l", label: "L", cm: 19 },
  { id: "xl", label: "XL", cm: 20 },
];

export const charms: Charm[] = [
  // Daisy Flowers
  { id: "daisy-white", name: "Daisy Flower (White)", image: "🌼", price: 6, category: "flowers", color: "white" },
  { id: "daisy-green", name: "Daisy Flower (Green)", image: "🌼", price: 6, category: "flowers", color: "green" },
  { id: "daisy-blue", name: "Daisy Flower (Blue)", image: "🌼", price: 6, category: "flowers", salePrice: 3.99, color: "blue" },
  { id: "daisy-light-blue", name: "Daisy Flower (Light Blue)", image: "🌼", price: 6, category: "flowers", color: "lightblue" },
  { id: "daisy-orange", name: "Daisy Flower (Orange)", image: "🌼", price: 6, category: "flowers", color: "orange" },
  { id: "daisy-yellow", name: "Daisy Flower (Yellow)", image: "🌼", price: 6, category: "flowers", soldOut: true, color: "yellow" },

  // Symbols
  { id: "heart", name: "Heart", image: "💛", price: 6, category: "symbols" },
  { id: "star", name: "Star", image: "⭐", price: 6, category: "symbols" },
  { id: "moon", name: "Moon", image: "🌙", price: 6, category: "symbols" },
  { id: "sun", name: "Sun", image: "☀️", price: 6, category: "symbols" },
  { id: "butterfly", name: "Butterfly", image: "🦋", price: 6, category: "symbols" },

  // Pendants
  { id: "evil-eye", name: "Evil Eye", image: "🧿", price: 6, category: "pendants" },
  { id: "clover", name: "Clover", image: "🍀", price: 6, category: "pendants" },
];

export const beads: Bead[] = [
  // Glass Beads
  { id: "glass-orange", name: "6mm Glass Bead (Orange)", image: "🟠", price: 2, type: "glass", color: "orange" },
  { id: "glass-light-blue", name: "6mm Glass Bead (Light Blue)", image: "🔵", price: 2, type: "glass", color: "lightblue" },
  { id: "glass-blue", name: "6mm Glass Bead (Blue)", image: "🔵", price: 2, type: "glass", color: "blue" },

  // Enamelled Beads
  { id: "enamel-blue", name: "Enamelled Bead (Blue)", image: "🔵", price: 2, type: "enamelled", color: "blue" },
  { id: "enamel-yellow", name: "Enamelled Bead (Yellow)", image: "🟡", price: 2, type: "enamelled", color: "yellow" },

  // Rondelle Beads
  { id: "rondelle-red", name: "Enamelled Rondelle Bead (Red)", image: "🔴", price: 1, type: "rondelle", soldOut: true, color: "red" },
  { id: "rondelle-blue", name: "Enamelled Rondelle Bead (Blue)", image: "🟣", price: 1, type: "rondelle", color: "purple" },
];

export const categories = [
  { id: "all", name: "All" },
  { id: "flowers", name: "Flowers" },
  { id: "symbols", name: "Symbols" },
  { id: "pendants", name: "Pendants" },
];

export const beadTypes = [
  { id: "all", name: "All" },
  { id: "glass", name: "Glass" },
  { id: "enamelled", name: "Enamelled" },
  { id: "rondelle", name: "Rondelle" },
];

export const BASE_PRICE = 6;
