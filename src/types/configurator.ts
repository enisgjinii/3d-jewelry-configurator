export interface Charm {
  id: string;
  name: string;
  image: string;
  price: number;
  category: 'letters' | 'symbols' | 'gemstones' | 'pendants';
}

export interface ThreadSize {
  id: string;
  name: string;
  diameter: string;
  price: number;
  image: string;
}

export interface BraceletConfig {
  thread: ThreadSize | null;
  charms: Charm[];
  totalPrice: number;
}

export interface SlotPosition {
  index: number;
  angle: number;
  x: number;
  y: number;
}
