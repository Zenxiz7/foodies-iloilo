export type CategoryId =
  | 'cafes'
  | 'fast-food'
  | 'resto'
  | 'karindiryas'
  | 'samgyup-wings'
  | 'hotpot-ramen';

export type SpiceLevel = 'none' | 'mild' | 'spicy';

export type SisterId = 'margo' | 'edith' | 'agnes';

export interface MenuItem {
  id: string;
  name: string;
  price: number; // in PHP (₱)
  description: string;
  isBestSeller?: boolean;
  spiceLevel: SpiceLevel;
  spiceNote?: string;
  hasShrimp?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  categoryId: CategoryId;
  district: string; // Strictly Iloilo districts & areas
  address: string;
  hours: string;
  priceTier: '₱' | '₱₱' | '₱₱₱';
  tagline: string;
  gfTip: string; // Helpful note for non-spicy / date vibe
  menu: MenuItem[];
}

export interface CategoryMeta {
  id: CategoryId;
  title: string;
  subtitle: string;
  icon: string; // Ionicons name
  sister: SisterId;
  sisterQuote: string;
  accentColor: string;
}

export interface AteMemory {
  id: string;
  photoUri: string;
  restaurantName: string;
  restaurantId?: string;
  categoryLabel?: string;
  dishOrdered: string;
  caption: string;
  rating: number; // 1 to 5
  spicyVerdict: 'gf-safe' | 'mild' | 'too-spicy';
  dateIso: string;
  isFavorite: boolean;
}

export type MainTab = 'explore' | 'ate' | 'favorites';

export type GreetingSound = 'hello' | 'bello' | 'belooooo';

export type PapoySound = 'papoy1' | 'papoy2' | 'papoy3';
