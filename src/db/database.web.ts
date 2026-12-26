import AsyncStorage from '@react-native-async-storage/async-storage';
import { ALL_RESTAURANTS } from '../data';
import { AteMemory, GreetingSound, MenuItem, PapoySound, Restaurant } from '../types';

const WEB_KEYS = {
  CUSTOM_RESTOS: '@foodies_sql_web_custom_restos_v1',
  CUSTOM_ITEMS: '@foodies_sql_web_custom_items_v1',
  FAV_RESTOS: '@foodies_sql_web_favs_v1',
  ATE_MEMS: '@foodies_sql_web_ate_v1',
  DISH_PHOTOS: '@foodies_sql_web_photos_v1',
  GF_SAFE: '@foodies_sql_web_gfsafe_v1',
  DARK_MODE: '@foodies_sql_web_darkmode_v1',
  GREETING_SOUND: '@foodies_sql_web_greeting_v1',
  PAPOY_SOUND: '@foodies_sql_web_papoy_v1',
};

export interface HydratedDbState {
  restaurants: Restaurant[];
  favoriteRestaurantIds: string[];
  ateMemories: AteMemory[];
  customDishPhotos: Record<string, string>;
  gfSafeOnly: boolean;
  darkMode: boolean;
  greetingSound: GreetingSound;
  papoySound: PapoySound;
}

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

export async function initDatabase(): Promise<HydratedDbState> {
  return loadAllState();
}

export async function loadAllState(): Promise<HydratedDbState> {
  const [customRestos, customItemsMap, favoriteRestaurantIds, ateMemories, customDishPhotos, gfSafeOnly, darkMode, greetingSound, papoySound] =
    await Promise.all([
      readJson<Restaurant[]>(WEB_KEYS.CUSTOM_RESTOS, []),
      readJson<Record<string, MenuItem[]>>(WEB_KEYS.CUSTOM_ITEMS, {}),
      readJson<string[]>(WEB_KEYS.FAV_RESTOS, []),
      readJson<AteMemory[]>(WEB_KEYS.ATE_MEMS, []),
      readJson<Record<string, string>>(WEB_KEYS.DISH_PHOTOS, {}),
      readJson<boolean>(WEB_KEYS.GF_SAFE, false),
      readJson<boolean>(WEB_KEYS.DARK_MODE, false),
      readJson<GreetingSound>(WEB_KEYS.GREETING_SOUND, 'hello'),
      readJson<PapoySound>(WEB_KEYS.PAPOY_SOUND, 'papoy2'),
    ]);

  const combined = [...customRestos, ...ALL_RESTAURANTS].map((r) => ({
    ...r,
    menu: [...(customItemsMap[r.id] ?? []), ...r.menu],
  }));

  return {
    restaurants: combined,
    favoriteRestaurantIds,
    ateMemories,
    customDishPhotos,
    gfSafeOnly,
    darkMode,
    greetingSound,
    papoySound,
  };
}

export async function dbToggleFavoriteRestaurant(restaurantId: string, shouldFavorite: boolean) {
  const cur = await readJson<string[]>(WEB_KEYS.FAV_RESTOS, []);
  const next = shouldFavorite
    ? [restaurantId, ...cur.filter((id) => id !== restaurantId)]
    : cur.filter((id) => id !== restaurantId);
  await writeJson(WEB_KEYS.FAV_RESTOS, next);
}

export async function dbInsertAteMemory(memory: AteMemory) {
  const cur = await readJson<AteMemory[]>(WEB_KEYS.ATE_MEMS, []);
  await writeJson(WEB_KEYS.ATE_MEMS, [memory, ...cur]);
}

export async function dbToggleFavoriteMemory(id: string, isFavorite: boolean) {
  const cur = await readJson<AteMemory[]>(WEB_KEYS.ATE_MEMS, []);
  await writeJson(
    WEB_KEYS.ATE_MEMS,
    cur.map((m) => (m.id === id ? { ...m, isFavorite } : m))
  );
}

export async function dbDeleteAteMemory(id: string) {
  const cur = await readJson<AteMemory[]>(WEB_KEYS.ATE_MEMS, []);
  await writeJson(
    WEB_KEYS.ATE_MEMS,
    cur.filter((m) => m.id !== id)
  );
}

export async function dbSetGfSafeOnly(enabled: boolean) {
  await writeJson(WEB_KEYS.GF_SAFE, enabled);
}

export async function dbSetDarkMode(enabled: boolean) {
  await writeJson(WEB_KEYS.DARK_MODE, enabled);
}

export async function dbSetGreetingSound(sound: GreetingSound) {
  await writeJson(WEB_KEYS.GREETING_SOUND, sound);
}

export async function dbSetPapoySound(sound: PapoySound) {
  await writeJson(WEB_KEYS.PAPOY_SOUND, sound);
}

export async function dbSetDishPhoto(dishId: string, photoUri: string) {
  const cur = await readJson<Record<string, string>>(WEB_KEYS.DISH_PHOTOS, {});
  await writeJson(WEB_KEYS.DISH_PHOTOS, { ...cur, [dishId]: photoUri });
}

export async function dbInsertRestaurant(resto: Restaurant) {
  const cur = await readJson<Restaurant[]>(WEB_KEYS.CUSTOM_RESTOS, []);
  await writeJson(WEB_KEYS.CUSTOM_RESTOS, [resto, ...cur]);
}

export async function dbInsertMenuItem(restaurantId: string, item: MenuItem) {
  const cur = await readJson<Record<string, MenuItem[]>>(WEB_KEYS.CUSTOM_ITEMS, {});
  const list = cur[restaurantId] ?? [];
  await writeJson(WEB_KEYS.CUSTOM_ITEMS, {
    ...cur,
    [restaurantId]: [item, ...list],
  });
}
