import { CategoryMeta } from '../types';
import { Colors } from '../theme/colors';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'cafes',
    title: "Cafe's",
    subtitle: 'Iloilo third-wave brews, heritage coffee & cozy pastry dates',
    icon: 'cafe',
    sister: 'margo',
    sisterQuote: 'Margo approves these cozy Iloilo coffee spots!',
    accentColor: Colors.margoTeal,
  },
  {
    id: 'fast-food',
    title: 'Fast-Food',
    subtitle: 'Iloilo-born favorites & quick comfort bites across the city',
    icon: 'fast-food',
    sister: 'edith',
    sisterQuote: 'Edith says: grab fries, chicken & go!',
    accentColor: Colors.edithPink,
  },
  {
    id: 'resto',
    title: 'Resto',
    subtitle: 'Iconic Ilonggo seafood, heritage classics & date-night dining',
    icon: 'restaurant',
    sister: 'margo',
    sisterQuote: 'Best Iloilo dining spots for special dates!',
    accentColor: Colors.neonYellow,
  },
  {
    id: 'karindiryas',
    title: 'Karindiryas',
    subtitle: 'Authentic La Paz batchoyans, kansi houses & lutong-bahay',
    icon: 'storefront',
    sister: 'agnes',
    sisterQuote: 'Agnes says: warm soup & lutong-bahay hugs!',
    accentColor: Colors.agnesPeach,
  },
  {
    id: 'samgyup-wings',
    title: 'Samgyups/Unli Wings',
    subtitle: 'Unlimited K-BBQ grills & crispy flavored wings in Iloilo',
    icon: 'flame',
    sister: 'edith',
    sisterQuote: 'Edith is ready for unlimited grill & wings!',
    accentColor: Colors.edithPink,
  },
  {
    id: 'hotpot-ramen',
    title: 'Hotpot/Ramens',
    subtitle: 'Rich Japanese ramen bowls & steaming Iloilo shabu-shabu',
    icon: 'nutrition',
    sister: 'agnes',
    sisterQuote: 'Agnes loves steaming, non-spicy cozy broths!',
    accentColor: Colors.agnesLavender,
  },
];
