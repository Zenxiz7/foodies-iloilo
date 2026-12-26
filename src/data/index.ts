import { CategoryId, Restaurant } from '../types';
import { CATEGORIES } from './categories';
import { CAFES_ILOILO } from './cafes';
import { FAST_FOOD_ILOILO } from './fastFood';
import { RESTOS_ILOILO } from './restos';
import { KARINDIRYAS_ILOILO } from './karindiryas';
import { SAMGYUP_WINGS_ILOILO } from './samgyupWings';
import { HOTPOT_RAMEN_ILOILO } from './hotpotRamen';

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
