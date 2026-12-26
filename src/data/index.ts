import { CategoryId, Restaurant } from '../types';
import { CATEGORIES } from './categories';
import { CAFES_ILOILO } from './cafes';
import { CAFES_EXTRA_ILOILO } from './cafesExtra';
import { FAST_FOOD_ILOILO } from './fastFood';
import { FAST_FOOD_EXTRA_ILOILO } from './fastFoodExtra';
import { RESTOS_ILOILO } from './restos';
import { RESTOS_EXTRA_ILOILO } from './restosExtra';
import { KARINDIRYAS_ILOILO } from './karindiryas';
import { KARINDIRYAS_EXTRA_ILOILO } from './karindiryasExtra';
import { SAMGYUP_WINGS_ILOILO } from './samgyupWings';
import { SAMGYUP_EXTRA_ILOILO } from './samgyupExtra';
import { HOTPOT_RAMEN_ILOILO } from './hotpotRamen';
import { HOTPOT_EXTRA_ILOILO } from './hotpotExtra';
import { SM_CITY_ILOILO_SPOTS } from './smCityIloilo';

export { CATEGORIES };

export const ALL_RESTAURANTS: Restaurant[] = [
  ...CAFES_ILOILO,
  ...CAFES_EXTRA_ILOILO,
  ...FAST_FOOD_ILOILO,
  ...FAST_FOOD_EXTRA_ILOILO,
  ...RESTOS_ILOILO,
  ...RESTOS_EXTRA_ILOILO,
  ...KARINDIRYAS_ILOILO,
  ...KARINDIRYAS_EXTRA_ILOILO,
  ...SAMGYUP_WINGS_ILOILO,
  ...SAMGYUP_EXTRA_ILOILO,
  ...HOTPOT_RAMEN_ILOILO,
  ...HOTPOT_EXTRA_ILOILO,
  ...SM_CITY_ILOILO_SPOTS,
];

export const getRestaurantsByCategory = (categoryId: CategoryId): Restaurant[] =>
  ALL_RESTAURANTS.filter((r) => r.categoryId === categoryId);

export const getCategoryMeta = (categoryId: CategoryId) =>
  CATEGORIES.find((c) => c.id === categoryId);
