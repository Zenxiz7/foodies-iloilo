import * as SQLite from 'expo-sqlite';
import { ALL_RESTAURANTS } from '../data';
import { AteMemory, CategoryId, GreetingSound, MenuItem, PapoySound, Restaurant, SpiceLevel } from '../types';

const DB_NAME = 'foodies_iloilo.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbPromise;
}

interface RestaurantRow {
  id: string;
  name: string;
  category_id: CategoryId;
  district: string;
  address: string;
  hours: string;
  price_tier: '₱' | '₱₱' | '₱₱₱';
  tagline: string;
  spice_tip: string;
}

interface MenuItemRow {
  id: string;
  restaurant_id: string;
  name: string;
  price: number;
  description: string;
  is_best_seller: number;
  spice_level: SpiceLevel;
  spice_note: string | null;
  photo_uri: string | null;
  has_shrimp?: number | null;
}

interface AteMemoryRow {
  id: string;
  photo_uri: string;
  restaurant_name: string;
  restaurant_id: string | null;
  category_label: string | null;
  dish_ordered: string;
  caption: string;
  rating: number;
  spicy_verdict: 'gf-safe' | 'mild' | 'too-spicy';
  date_iso: string;
  is_favorite: number;
}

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

/**
 * Initializes the on-device SQLite database (tables, indexes, and initial seed of
 * all 58 Iloilo restaurants & 700+ menu items inside a single atomic transaction).
 */
export async function initDatabase(): Promise<HydratedDbState> {
  const db = await getDb();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS restaurants (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      category_id TEXT NOT NULL,
      district TEXT NOT NULL,
      address TEXT NOT NULL,
      hours TEXT NOT NULL,
      price_tier TEXT NOT NULL,
      tagline TEXT NOT NULL,
      spice_tip TEXT NOT NULL,
      is_custom INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY NOT NULL,
      restaurant_id TEXT NOT NULL,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      description TEXT NOT NULL,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      spice_level TEXT NOT NULL,
      spice_note TEXT,
      photo_uri TEXT,
      FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS favorites (
      restaurant_id TEXT PRIMARY KEY NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ate_memories (
      id TEXT PRIMARY KEY NOT NULL,
      photo_uri TEXT NOT NULL,
      restaurant_name TEXT NOT NULL,
      restaurant_id TEXT,
      category_label TEXT,
      dish_ordered TEXT NOT NULL,
      caption TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      spicy_verdict TEXT NOT NULL DEFAULT 'gf-safe',
      date_iso TEXT NOT NULL,
      is_favorite INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_restaurants_category ON restaurants(category_id);
    CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant ON menu_items(restaurant_id);
    CREATE INDEX IF NOT EXISTS idx_menu_items_spice ON menu_items(spice_level);
  `);

  // Non-destructive column upgrade for explicit custom shrimp flag
  try {
    await db.execAsync('ALTER TABLE menu_items ADD COLUMN has_shrimp INTEGER');
  } catch {
    // Column already exists
  }

  // Sync built-in Iloilo catalog whenever seed version upgrades (INSERT OR IGNORE keeps user edits/favorites/Ate! safe)
  const SEED_VERSION = 'v5_127_iloilo_spots';
  const seedRow = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM app_settings WHERE key = 'seed_version'"
  );

  if (!seedRow || seedRow.value !== SEED_VERSION) {
    await db.withTransactionAsync(async () => {
      for (const r of ALL_RESTAURANTS) {
        await db.runAsync(
          `INSERT OR IGNORE INTO restaurants
            (id, name, category_id, district, address, hours, price_tier, tagline, spice_tip, is_custom)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
          r.id,
          r.name,
          r.categoryId,
          r.district,
          r.address,
          r.hours,
          r.priceTier,
          r.tagline,
          r.gfTip
        );
        for (const m of r.menu) {
          await db.runAsync(
            `INSERT OR IGNORE INTO menu_items
              (id, restaurant_id, name, price, description, is_best_seller, spice_level, spice_note, photo_uri)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
            m.id,
            r.id,
            m.name,
            m.price,
            m.description,
            m.isBestSeller ? 1 : 0,
            m.spiceLevel,
            m.spiceNote ?? null
          );
        }
      }
      await db.runAsync(
        "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('seed_version', ?)",
        SEED_VERSION
      );
    });
  }

  return loadAllState();
}

export async function loadAllState(): Promise<HydratedDbState> {
  const db = await getDb();

  const [restoRows, itemRows, favRows, memRows, settingRow, darkRow, greetRow, papoyRow] = await Promise.all([
    db.getAllAsync<RestaurantRow>('SELECT * FROM restaurants ORDER BY is_custom DESC, rowid ASC'),
    db.getAllAsync<MenuItemRow>('SELECT * FROM menu_items ORDER BY rowid ASC'),
    db.getAllAsync<{ restaurant_id: string }>('SELECT restaurant_id FROM favorites ORDER BY created_at DESC'),
    db.getAllAsync<AteMemoryRow>('SELECT * FROM ate_memories ORDER BY date_iso DESC'),
    db.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = 'gf_safe_only'"),
    db.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = 'dark_mode'"),
    db.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = 'greeting_sound'"),
    db.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = 'papoy_sound'"),
  ]);

  const itemsByResto: Record<string, MenuItem[]> = {};
  const customDishPhotos: Record<string, string> = {};

  for (const row of itemRows) {
    if (!itemsByResto[row.restaurant_id]) itemsByResto[row.restaurant_id] = [];
    itemsByResto[row.restaurant_id].push({
      id: row.id,
      name: row.name,
      price: row.price,
      description: row.description,
      isBestSeller: row.is_best_seller === 1,
      spiceLevel: row.spice_level,
      spiceNote: row.spice_note ?? undefined,
      hasShrimp:
        row.has_shrimp === 1
          ? true
          : row.has_shrimp === 0
          ? false
          : undefined,
    });
    if (row.photo_uri) {
      customDishPhotos[row.id] = row.photo_uri;
    }
  }

  const restaurants: Restaurant[] = restoRows.map((r) => ({
    id: r.id,
    name: r.name,
    categoryId: r.category_id,
    district: r.district,
    address: r.address,
    hours: r.hours,
    priceTier: r.price_tier,
    tagline: r.tagline,
    gfTip: r.spice_tip,
    menu: itemsByResto[r.id] ?? [],
  }));

  const ateMemories: AteMemory[] = memRows.map((m) => ({
    id: m.id,
    photoUri: m.photo_uri,
    restaurantName: m.restaurant_name,
    restaurantId: m.restaurant_id ?? undefined,
    categoryLabel: m.category_label ?? undefined,
    dishOrdered: m.dish_ordered,
    caption: m.caption,
    rating: m.rating,
    spicyVerdict: m.spicy_verdict,
    dateIso: m.date_iso,
    isFavorite: m.is_favorite === 1,
  }));

  const rawGreet = greetRow?.value;
  const greetingSound: GreetingSound =
    rawGreet === 'bello' || rawGreet === 'belooooo' ? rawGreet : 'hello';
  const rawPapoy = papoyRow?.value;
  const papoySound: PapoySound =
    rawPapoy === 'papoy1' || rawPapoy === 'papoy3' ? rawPapoy : 'papoy2';

  return {
    restaurants,
    favoriteRestaurantIds: favRows.map((f) => f.restaurant_id),
    ateMemories,
    customDishPhotos,
    gfSafeOnly: settingRow?.value === '1',
    darkMode: darkRow?.value === '1',
    greetingSound,
    papoySound,
  };
}

export async function dbToggleFavoriteRestaurant(restaurantId: string, shouldFavorite: boolean) {
  const db = await getDb();
  if (shouldFavorite) {
    await db.runAsync('INSERT OR IGNORE INTO favorites (restaurant_id) VALUES (?)', restaurantId);
  } else {
    await db.runAsync('DELETE FROM favorites WHERE restaurant_id = ?', restaurantId);
  }
}

export async function dbInsertAteMemory(memory: AteMemory) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO ate_memories
      (id, photo_uri, restaurant_name, restaurant_id, category_label, dish_ordered, caption, rating, spicy_verdict, date_iso, is_favorite)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    memory.id,
    memory.photoUri,
    memory.restaurantName,
    memory.restaurantId ?? null,
    memory.categoryLabel ?? null,
    memory.dishOrdered,
    memory.caption,
    memory.rating,
    memory.spicyVerdict,
    memory.dateIso,
    memory.isFavorite ? 1 : 0
  );
}

export async function dbToggleFavoriteMemory(id: string, isFavorite: boolean) {
  const db = await getDb();
  await db.runAsync('UPDATE ate_memories SET is_favorite = ? WHERE id = ?', isFavorite ? 1 : 0, id);
}

export async function dbDeleteAteMemory(id: string) {
  const db = await getDb();
  await db.runAsync('DELETE FROM ate_memories WHERE id = ?', id);
}

export async function dbSetGfSafeOnly(enabled: boolean) {
  const db = await getDb();
  await db.runAsync(
    "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('gf_safe_only', ?)",
    enabled ? '1' : '0'
  );
}

export async function dbSetDarkMode(enabled: boolean) {
  const db = await getDb();
  await db.runAsync(
    "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('dark_mode', ?)",
    enabled ? '1' : '0'
  );
}

export async function dbSetGreetingSound(sound: GreetingSound) {
  const db = await getDb();
  await db.runAsync(
    "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('greeting_sound', ?)",
    sound
  );
}

export async function dbSetPapoySound(sound: PapoySound) {
  const db = await getDb();
  await db.runAsync(
    "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('papoy_sound', ?)",
    sound
  );
}

export async function dbSetDishPhoto(dishId: string, photoUri: string) {
  const db = await getDb();
  await db.runAsync('UPDATE menu_items SET photo_uri = ? WHERE id = ?', photoUri, dishId);
}

export async function dbInsertRestaurant(resto: Restaurant) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO restaurants
        (id, name, category_id, district, address, hours, price_tier, tagline, spice_tip, is_custom)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      resto.id,
      resto.name,
      resto.categoryId,
      resto.district,
      resto.address,
      resto.hours,
      resto.priceTier,
      resto.tagline,
      resto.gfTip
    );
    for (const m of resto.menu) {
      await db.runAsync(
        `INSERT INTO menu_items
          (id, restaurant_id, name, price, description, is_best_seller, spice_level, spice_note, photo_uri)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
        m.id,
        resto.id,
        m.name,
        m.price,
        m.description,
        m.isBestSeller ? 1 : 0,
        m.spiceLevel,
        m.spiceNote ?? null
      );
    }
  });
}

export async function dbInsertMenuItem(restaurantId: string, item: MenuItem) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO menu_items
      (id, restaurant_id, name, price, description, is_best_seller, spice_level, spice_note, photo_uri, has_shrimp)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)`,
    item.id,
    restaurantId,
    item.name,
    item.price,
    item.description,
    item.isBestSeller ? 1 : 0,
    item.spiceLevel,
    item.spiceNote ?? null,
    item.hasShrimp === true ? 1 : item.hasShrimp === false ? 0 : null
  );
}
