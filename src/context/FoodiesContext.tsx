import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AteMemory } from '../types';

const STORAGE_KEYS = {
  FAV_RESTAURANTS: '@foodies_iloilo_fav_restaurants_v1',
  ATE_MEMORIES: '@foodies_iloilo_ate_memories_v1',
  GF_SAFE_ONLY: '@foodies_iloilo_gf_safe_v1',
  DISH_PHOTOS: '@foodies_iloilo_dish_photos_v1',
};

interface FoodiesContextValue {
  favoriteRestaurantIds: string[];
  ateMemories: AteMemory[];
  gfSafeOnly: boolean;
  customDishPhotos: Record<string, string>;
  isLoaded: boolean;
  isRestaurantFavorite: (id: string) => boolean;
  toggleFavoriteRestaurant: (id: string) => void;
  addAteMemory: (memory: Omit<AteMemory, 'id' | 'dateIso'>) => void;
  toggleFavoriteMemory: (id: string) => void;
  deleteAteMemory: (id: string) => void;
  toggleGfSafeOnly: () => void;
  setDishPhoto: (dishId: string, photoUri: string) => void;
}

const FoodiesContext = createContext<FoodiesContextValue | null>(null);

export const FoodiesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [favoriteRestaurantIds, setFavoriteRestaurantIds] = useState<string[]>([]);
  const [ateMemories, setAteMemories] = useState<AteMemory[]>([]);
  const [gfSafeOnly, setGfSafeOnly] = useState<boolean>(false);
  const [customDishPhotos, setCustomDishPhotos] = useState<Record<string, string>>({});
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    const loadState = async () => {
      try {
        const [favRaw, memRaw, gfRaw, photoRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.FAV_RESTAURANTS),
          AsyncStorage.getItem(STORAGE_KEYS.ATE_MEMORIES),
          AsyncStorage.getItem(STORAGE_KEYS.GF_SAFE_ONLY),
          AsyncStorage.getItem(STORAGE_KEYS.DISH_PHOTOS),
        ]);
        if (favRaw) setFavoriteRestaurantIds(JSON.parse(favRaw));
        if (memRaw) setAteMemories(JSON.parse(memRaw));
        if (gfRaw) setGfSafeOnly(JSON.parse(gfRaw));
        if (photoRaw) setCustomDishPhotos(JSON.parse(photoRaw));
      } catch {
        // Fallback silently
      } finally {
        setIsLoaded(true);
      }
    };
    loadState();
  }, []);

  const persist = (key: string, value: unknown) => {
    AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  };

  const isRestaurantFavorite = (id: string) =>
    favoriteRestaurantIds.includes(id);

  const toggleFavoriteRestaurant = (id: string) => {
    setFavoriteRestaurantIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [id, ...prev];
      persist(STORAGE_KEYS.FAV_RESTAURANTS, next);
      return next;
    });
  };

  const addAteMemory = (memory: Omit<AteMemory, 'id' | 'dateIso'>) => {
    const newMemory: AteMemory = {
      ...memory,
      id: `ate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dateIso: new Date().toISOString(),
    };
    setAteMemories((prev) => {
      const next = [newMemory, ...prev];
      persist(STORAGE_KEYS.ATE_MEMORIES, next);
      return next;
    });
  };

  const toggleFavoriteMemory = (id: string) => {
    setAteMemories((prev) => {
      const next = prev.map((m) =>
        m.id === id ? { ...m, isFavorite: !m.isFavorite } : m
      );
      persist(STORAGE_KEYS.ATE_MEMORIES, next);
      return next;
    });
  };

  const deleteAteMemory = (id: string) => {
    setAteMemories((prev) => {
      const next = prev.filter((m) => m.id !== id);
      persist(STORAGE_KEYS.ATE_MEMORIES, next);
      return next;
    });
  };

  const toggleGfSafeOnly = () => {
    setGfSafeOnly((prev) => {
      const next = !prev;
      persist(STORAGE_KEYS.GF_SAFE_ONLY, next);
      return next;
    });
  };

  const setDishPhoto = (dishId: string, photoUri: string) => {
    setCustomDishPhotos((prev) => {
      const next = { ...prev, [dishId]: photoUri };
      persist(STORAGE_KEYS.DISH_PHOTOS, next);
      return next;
    });
  };

  return (
    <FoodiesContext.Provider
      value={{
        favoriteRestaurantIds,
        ateMemories,
        gfSafeOnly,
        customDishPhotos,
        isLoaded,
        isRestaurantFavorite,
        toggleFavoriteRestaurant,
        addAteMemory,
        toggleFavoriteMemory,
        deleteAteMemory,
        toggleGfSafeOnly,
        setDishPhoto,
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
