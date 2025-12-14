import { Charm, ThreadSize } from "@/types/configurator";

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

export const charms: Charm[] = [
  // Letters
  { id: "a", name: "Letter A", image: "🅰️", price: 15, category: "letters" },
  { id: "b", name: "Letter B", image: "🅱️", price: 15, category: "letters" },
  { id: "c", name: "Letter C", image: "©️", price: 15, category: "letters" },
  { id: "d", name: "Letter D", image: "🇩", price: 15, category: "letters" },
  { id: "e", name: "Letter E", image: "🇪", price: 15, category: "letters" },
  { id: "f", name: "Letter F", image: "🇫", price: 15, category: "letters" },
  
  // Symbols
  { id: "heart", name: "Heart", image: "💛", price: 18, category: "symbols" },
  { id: "star", name: "Star", image: "⭐", price: 18, category: "symbols" },
  { id: "moon", name: "Moon", image: "🌙", price: 20, category: "symbols" },
  { id: "sun", name: "Sun", image: "☀️", price: 20, category: "symbols" },
  { id: "infinity", name: "Infinity", image: "♾️", price: 22, category: "symbols" },
  { id: "butterfly", name: "Butterfly", image: "🦋", price: 22, category: "symbols" },
  
  // Gemstones
  { id: "diamond", name: "Diamond", image: "💎", price: 35, category: "gemstones" },
  { id: "ruby", name: "Ruby", image: "❤️‍🔥", price: 32, category: "gemstones" },
  { id: "emerald", name: "Emerald", image: "💚", price: 32, category: "gemstones" },
  { id: "sapphire", name: "Sapphire", image: "💙", price: 32, category: "gemstones" },
  { id: "amethyst", name: "Amethyst", image: "💜", price: 28, category: "gemstones" },
  { id: "topaz", name: "Topaz", image: "🧡", price: 28, category: "gemstones" },
  
  // Pendants
  { id: "lock", name: "Lock", image: "🔒", price: 25, category: "pendants" },
  { id: "key", name: "Key", image: "🔑", price: 25, category: "pendants" },
  { id: "crown", name: "Crown", image: "👑", price: 30, category: "pendants" },
  { id: "evil-eye", name: "Evil Eye", image: "🧿", price: 28, category: "pendants" },
  { id: "clover", name: "Clover", image: "🍀", price: 22, category: "pendants" },
  { id: "feather", name: "Feather", image: "🪶", price: 24, category: "pendants" },
];

export const categories = [
  { id: "all", name: "All" },
  { id: "letters", name: "Letters" },
  { id: "symbols", name: "Symbols" },
  { id: "gemstones", name: "Gemstones" },
  { id: "pendants", name: "Pendants" },
];
