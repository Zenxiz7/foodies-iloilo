import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ALL_RESTAURANTS } from '../data';
import {
  dbDeleteAteMemory,
  dbInsertAteMemory,
  dbInsertMenuItem,
  dbInsertRestaurant,
  dbSetDarkMode,
  dbSetDishPhoto,
  dbSetGfSafeOnly,
  dbSetGreetingSound,
  dbSetPapoySound,
  dbToggleFavoriteMemory,
  dbToggleFavoriteRestaurant,
  initDatabase,
} from '../db/database';
import { DarkColors, getShadows, LightColors, ThemeColors } from '../theme/colors';
import { AteMemory, GreetingSound, MenuItem, PapoySound, Restaurant } from '../types';

interface FoodiesContextValue {
  restaurants: Restaurant[];
  favoriteRestaurantIds: string[];
  ateMemories: AteMemory[];
  gfSafeOnly: boolean;
  darkMode: boolean;
  greetingSound: GreetingSound;
  papoySound: PapoySound;
  colors: ThemeColors;
  shadows: ReturnType<typeof getShadows>;
  customDishPhotos: Record<string, string>;
  isLoaded: boolean;
  isRestaurantFavorite: (id: string) => boolean;
  toggleFavoriteRestaurant: (id: string) => void;
  addAteMemory: (memory: Omit<AteMemory, 'id' | 'dateIso'>) => void;
  toggleFavoriteMemory: (id: string) => void;
  deleteAteMemory: (id: string) => void;
  toggleGfSafeOnly: () => void;
  toggleDarkMode: () => void;
  setGreetingSound: (sound: GreetingSound) => void;
  setPapoySound: (sound: PapoySound) => void;
  setDishPhoto: (dishId: string, photoUri: string) => void;
  addCustomRestaurant: (resto: Restaurant) => void;
  addCustomDish: (restaurantId: string, item: MenuItem) => void;
}

const FoodiesContext = createContext<FoodiesContextValue | null>(null);

export const FoodiesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>(ALL_RESTAURANTS);
  const [favoriteRestaurantIds, setFavoriteRestaurantIds] = useState<string[]>([]);
  const [ateMemories, setAteMemories] = useState<AteMemory[]>([]);
  const [gfSafeOnly, setGfSafeOnly] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [greetingSound, setGreetingSoundState] = useState<GreetingSound>('hello');
  const [papoySound, setPapoySoundState] = useState<PapoySound>('papoy2');
  const [customDishPhotos, setCustomDishPhotos] = useState<Record<string, string>>({});
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const colors = darkMode ? DarkColors : LightColors;
  const shadows = useMemo(() => getShadows(darkMode), [darkMode]);

  useEffect(() => {
    let active = true;
    initDatabase()
      .then((state) => {
        if (!active) return;
        if (state.restaurants.length > 0) setRestaurants(state.restaurants);
        setFavoriteRestaurantIds(state.favoriteRestaurantIds);
        setAteMemories(state.ateMemories);
        setCustomDishPhotos(state.customDishPhotos);
        setGfSafeOnly(state.gfSafeOnly);
        setDarkMode(state.darkMode);
        setGreetingSoundState(state.greetingSound);
        setPapoySoundState(state.papoySound);
      })
      .catch(() => {
        // Fallback silently to bundled catalog
      })
      .finally(() => {
        if (active) setIsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const isRestaurantFavorite = (id: string) =>
    favoriteRestaurantIds.includes(id);

  const toggleFavoriteRestaurant = (id: string) => {
    setFavoriteRestaurantIds((prev) => {
      const shouldFav = !prev.includes(id);
      const next = shouldFav ? [id, ...prev] : prev.filter((item) => item !== id);
      dbToggleFavoriteRestaurant(id, shouldFav).catch(() => {});
      return next;
    });
  };

  const addAteMemory = (memory: Omit<AteMemory, 'id' | 'dateIso'>) => {
    const newMemory: AteMemory = {
      ...memory,
      id: `ate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dateIso: new Date().toISOString(),
    };
    setAteMemories((prev) => [newMemory, ...prev]);
    dbInsertAteMemory(newMemory).catch(() => {});
  };

  const toggleFavoriteMemory = (id: string) => {
    setAteMemories((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextFav = !m.isFavorite;
        dbToggleFavoriteMemory(id, nextFav).catch(() => {});
        return { ...m, isFavorite: nextFav };
      })
    );
  };

  const deleteAteMemory = (id: string) => {
    setAteMemories((prev) => prev.filter((m) => m.id !== id));
    dbDeleteAteMemory(id).catch(() => {});
  };

  const toggleGfSafeOnly = () => {
    setGfSafeOnly((prev) => {
      const next = !prev;
      dbSetGfSafeOnly(next).catch(() => {});
      return next;
    });
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      dbSetDarkMode(next).catch(() => {});
      return next;
    });
  };

  const setGreetingSound = (sound: GreetingSound) => {
    setGreetingSoundState(sound);
    dbSetGreetingSound(sound).catch(() => {});
  };

  const setPapoySound = (sound: PapoySound) => {
    setPapoySoundState(sound);
    dbSetPapoySound(sound).catch(() => {});
  };

  const setDishPhoto = (dishId: string, photoUri: string) => {
    setCustomDishPhotos((prev) => ({ ...prev, [dishId]: photoUri }));
    dbSetDishPhoto(dishId, photoUri).catch(() => {});
  };

  const addCustomRestaurant = (resto: Restaurant) => {
    setRestaurants((prev) => [resto, ...prev]);
    dbInsertRestaurant(resto).catch(() => {});
  };

  const addCustomDish = (restaurantId: string, item: MenuItem) => {
    setRestaurants((prev) =>
      prev.map((r) =>
        r.id === restaurantId ? { ...r, menu: [item, ...r.menu] } : r
      )
    );
    dbInsertMenuItem(restaurantId, item).catch(() => {});
  };

  return (
    <FoodiesContext.Provider
      value={{
        restaurants,
        favoriteRestaurantIds,
        ateMemories,
        gfSafeOnly,
        darkMode,
        greetingSound,
        papoySound,
        colors,
        shadows,
        customDishPhotos,
        isLoaded,
        isRestaurantFavorite,
        toggleFavoriteRestaurant,
        addAteMemory,
        toggleFavoriteMemory,
        deleteAteMemory,
        toggleGfSafeOnly,
        toggleDarkMode,
        setGreetingSound,
        setPapoySound,
        setDishPhoto,
        addCustomRestaurant,
        addCustomDish,
      }}
    >
      {children}
    </FoodiesContext.Provider>
  );
};

export const useFoodies = () => {
  const ctx = useContext(FoodiesContext);
  if (!ctx) {
    throw new Error('useFoodies must be used inside FoodiesProvider');
  }
  return ctx;
};
