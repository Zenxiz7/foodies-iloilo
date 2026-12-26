import { CategoryMeta } from '../types';
import { Colors } from '../theme/colors';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'cafes',
    title: "Cafe's",
    subtitle: 'Iloilo third-wave brews, heritage coffee & cozy pastry dates',
    icon: 'cafe',
    sister: 'margo',
    sisterQuote: 'Cozy Iloilo coffee shops & sweet pastries',
    accentColor: Colors.margoTeal,
  },
  {
    id: 'fast-food',
    title: 'Fast-Food',
    subtitle: 'Iloilo-born favorites & quick comfort bites across the city',
    icon: 'fast-food',
    sister: 'edith',
    sisterQuote: 'Crispy chicken, burgers & quick bites',
    accentColor: Colors.edithPink,
  },
  {
    id: 'resto',
    title: 'Resto',
    subtitle: 'Iconic Ilonggo seafood, heritage classics & date-night dining',
    icon: 'restaurant',
    sister: 'margo',
    sisterQuote: 'Best Iloilo dining spots for special dates',
    accentColor: Colors.neonYellow,
  },
  {
    id: 'karindiryas',
    title: 'Karindiryas',
    subtitle: 'Authentic La Paz batchoyans, kansi houses & lutong-bahay',
    icon: 'storefront',
    sister: 'agnes',
    sisterQuote: 'Warm batchoy, kansi & authentic lutong-bahay',
    accentColor: Colors.agnesPeach,
  },
  {
    id: 'samgyup-wings',
    title: 'Samgyups/Unli Wings',
    subtitle: 'Unlimited K-BBQ grills & crispy flavored wings in Iloilo',
    icon: 'flame',
    sister: 'edith',
    sisterQuote: 'Unlimited Korean BBQ grills & crispy wings',
    accentColor: Colors.edithPink,
  },
  {
    id: 'hotpot-ramen',
    title: 'Hotpot/Ramens',
    subtitle: 'Rich Japanese ramen bowls & steaming Iloilo shabu-shabu',
    icon: 'nutrition',
    sister: 'agnes',
    sisterQuote: 'Rich ramen bowls & steaming shabu-shabu',
    accentColor: Colors.agnesLavender,
  },
];
