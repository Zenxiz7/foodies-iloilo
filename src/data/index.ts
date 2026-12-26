import { CategoryId, Restaurant } from '../types';
import { CATEGORIES } from './categories';
import { CAFES_ILOILO, FAST_FOOD_ILOILO } from './cafesAndFastFood';
import { KARINDIRYAS_ILOILO, RESTOS_ILOILO } from './restosAndKarindiryas';
import { HOTPOT_RAMEN_ILOILO, SAMGYUP_WINGS_ILOILO } from './samgyupAndRamen';

export { CATEGORIES };

export const ALL_RESTAURANTS: Restaurant[] = [
  ...CAFES_ILOILO,
  ...FAST_FOOD_ILOILO,
  ...RESTOS_ILOILO,
  ...KARINDIRYAS_ILOILO,
  ...SAMGYUP_WINGS_ILOILO,
  ...HOTPOT_RAMEN_ILOILO,
];

export const getRestaurantsByCategory = (categoryId: CategoryId): Restaurant[] =>
  ALL_RESTAURANTS.filter((r) => r.categoryId === categoryId);

export const getCategoryMeta = (categoryId: CategoryId) =>
  CATEGORIES.find((c) => c.id === categoryId);
