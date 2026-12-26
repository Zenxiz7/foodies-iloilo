import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CategoryId, MainTab, Restaurant } from './src/types';
import { Colors, Shadows } from './src/theme/colors';
import { FoodiesProvider, useFoodies } from './src/context/FoodiesContext';
import { ExploreScreen } from './src/screens/ExploreScreen';
import { AteScreen } from './src/screens/AteScreen';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { AteUploadModal } from './src/components/AteUploadModal';
import { MinionPullProvider, SpringButton } from './src/components/AnimatedPrimitives';

const FoodiesShell: React.FC = () => {
  const { addAteMemory, ateMemories, favoriteRestaurantIds } = useFoodies();

  const [activeTab, setActiveTab] = useState<MainTab>('explore');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadInitialResto, setUploadInitialResto] = useState<Restaurant | null>(null);

  const openAteUpload = (resto?: Restaurant) => {
    setUploadInitialResto(resto ?? null);
    setUploadModalOpen(true);
  };

  const handleOpenRestaurantFromFavorites = (resto: Restaurant) => {
    setSelectedCategory(resto.categoryId);
    setSelectedRestaurant(resto);
    setActiveTab('explore');
  };

  const favTotal =
    favoriteRestaurantIds.length +
    ateMemories.filter((m) => m.isFavorite).length;

  const tabs: {
    id: MainTab;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
    badge?: number;
  }[] = [
    {
      id: 'explore',
      label: 'Explore',
      icon: 'compass-outline',
      activeIcon: 'compass',
    },
    {
      id: 'ate',
      label: 'Ate!',
      icon: 'camera-outline',
      activeIcon: 'camera',
      badge: ateMemories.length > 0 ? ateMemories.length : undefined,
    },
    {
      id: 'favorites',
      label: 'Favorites',
      icon: 'heart-outline',
      activeIcon: 'heart',
      badge: favTotal > 0 ? favTotal : undefined,
    },
  ];

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <View style={styles.mainStage}>
        {activeTab === 'explore' && (
          <ExploreScreen
            selectedCategory={selectedCategory}
            selectedRestaurant={selectedRestaurant}
            onSelectCategory={setSelectedCategory}
            onSelectRestaurant={setSelectedRestaurant}
            onOpenAteUpload={openAteUpload}
          />
        )}
        {activeTab === 'ate' && (
          <AteScreen onOpenUpload={() => openAteUpload()} />
        )}
        {activeTab === 'favorites' && (
          <FavoritesScreen onOpenRestaurant={handleOpenRestaurantFromFavorites} />
        )}
      </View>

      {/* Floating Soft Yellow-Neon Bottom Tab Bar */}
      <View style={styles.tabBarOuter}>
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <SpringButton
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[styles.tabItem, isActive && styles.tabItemActive]}
                scaleTo={0.92}
              >
                <View style={styles.tabIconWrap}>
                  <Ionicons
                    name={isActive ? tab.activeIcon : tab.icon}
                    size={20}
                    color={isActive ? Colors.textOnYellow : Colors.textSecondary}
                  />
                  {tab.badge !== undefined && !isActive && (
                    <View style={styles.tabBadge}>
                      <Text style={styles.tabBadgeText}>
                        {tab.badge > 99 ? '99+' : tab.badge}
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    isActive && styles.tabLabelActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </SpringButton>
            );
          })}
        </View>
      </View>

      {/* Photo Upload Modal -> Saves into "Ate!" */}
      <AteUploadModal
        visible={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        initialRestaurant={uploadInitialResto}
        onSave={(payload) => {
          addAteMemory(payload);
          setActiveTab('ate');
        }}
      />
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <FoodiesProvider>
        <MinionPullProvider>
          <FoodiesShell />
        </MinionPullProvider>
      </FoodiesProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  mainStage: {
    flex: 1,
  },
  tabBarOuter: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 253, 244, 0.97)',
    borderRadius: 30,
    padding: 6,
    borderWidth: 3,
    borderColor: '#AEB6C4',
    justifyContent: 'space-between',
    gap: 6,
    ...Shadows.neonSoft,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 22,
  },
  tabItemActive: {
    backgroundColor: Colors.neonYellow,
  },
  tabIconWrap: {
    position: 'relative',
  },
  tabBadge: {
    position: 'absolute',
    top: -6,
    right: -10,
    backgroundColor: Colors.edithPink,
    borderRadius: 999,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
  },
  tabLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: Colors.textOnYellow,
    fontWeight: '900',
  },
});
