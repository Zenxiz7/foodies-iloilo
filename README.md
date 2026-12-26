# Foodies! — Iloilo Couple's Food Guide (Android & iOS)

A cross-platform **Android & iOS** mobile app built with **React Native (Expo + TypeScript)** featuring a cozy **soft yellow-neon** aesthetic and **Despicable Me Three Sisters (Margo, Edith & Agnes)** themed artwork — crafted exclusively for food dates in **Iloilo**!

## Features

- **Iloilo-Only Restaurant Directory (58 Real Spots)** across 6 categories:
  - **Cafe's** — Madge Cafe, Ñuwave, Sōl Coffee, LoCo, Monkey Grounds, Neighbor Coffee, Coffeebreak, Starboard, The Yield, Bluejay, Saigon Brewers
  - **Fast-Food** — Mang Inasal (born in Iloilo!), Jollibee, McDonald's, Chowking, KFC, Burger King, BonChon, Tokyo Tokyo, Greenwich
  - **Resto** — Tatoy's, Breakthrough, Roberto's, Punot, Ponsyon, Griller's Oyster House, Barrio Inasal, Troi Oi, Giuseppe, Stella PH, Kuya J
  - **Karindiryas** — Netong's, Deco's, Ted's, Popoy's, Alicia's, Pat-Pat's Kansi, Kap Ising's Pancit Molo, Nora's Eatery, Kawali-an sa Molo, Lizel's Eatery
  - **Samgyups/Unli Wings** — Premier The Samgyupsal, Seoul Korean Grill, Smoke Donenoo, Kangbyon, Sot Ddu-Kung, Samgyupsalamat, Fueled Wings, Chick-In, American Wings
  - **Hotpot/Ramens** — Nabe Unlimited Japanese Hotpot, Akamon Ramen Bar, Oishi Ramen Bai, Saiko Ramen & Sushi, Botejyu, Tong Yang, Red House Taiwan Shabu-Shabu, Nonki
- **Best Sellers + Full Menus & PHP Prices** — Every restaurant highlights its Best Sellers and lists full menu items with prices (`₱`) and descriptions.
- **GF Non-Spicy Safety System** — Every single dish is tagged `Not Spicy • GF-Safe`, `Mild Spice`, or `Spicy! • Skip for GF` with helpful ordering notes and a one-tap **GF-Safe Filter**.
- **Ate! Food Photo Diary** — Upload photos from your phone's gallery or camera right into **Ate!**, link the Iloilo spot, rate your date, tag whether it was GF-safe, and **heart your Favorite memories**.
- **Favorites Hub** — Save both favorite Iloilo spots and favorite **Ate!** date photos (persisted locally on-device via `AsyncStorage`).
- **Soft Yellow Neon + Three Sisters Theme & Smooth Transitions** — Warm dark charcoal surfaces with gentle neon-yellow glow, animated Margo/Edith/Agnes vector illustrations, spring-animated buttons, and smooth category & screen transitions.

## Running on Android & iOS

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Expo Dev Server
```bash
npx expo start
```

### 3. Open on Your Phones (Android & iOS)
- Install **Expo Go** from the Google Play Store (Android) or App Store (iOS).
- Scan the QR code shown in your terminal to run **Foodies!** live on both Android and iOS!
- Or run `npm run android` / `npm run ios` / `npm run web`.

## Tech Stack
- **React Native** + **Expo (TypeScript)**
- **react-native-svg** (Custom animated Despicable Me Three Sisters illustrations)
- **expo-image-picker** (Gallery & Camera uploads to **Ate!**)
- **@react-native-async-storage/async-storage** (Persistent Favorites & Ate! memories)
- **expo-linear-gradient** & **expo-haptics**
