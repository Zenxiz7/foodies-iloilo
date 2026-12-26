import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ALL_RESTAURANTS, getCategoryMeta } from '../data';
import { Restaurant } from '../types';
import { Colors, Shadows } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import {
  HeartButton,
  SpringButton,
  StaggerItem,
  TransitionScreen,
} from '../components/AnimatedPrimitives';
import { FluffyEmptyArt, SisterAvatar } from '../components/ThreeSistersArt';

interface FavoritesScreenProps {
  onOpenRestaurant: (resto: Restaurant) => void;
}

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  onOpenRestaurant,
}) => {
  const {
    favoriteRestaurantIds,
    toggleFavoriteRestaurant,
    ateMemories,
    toggleFavoriteMemory,
  } = useFoodies();

  const [section, setSection] = useState<'spots' | 'photos'>('spots');

  const favRestaurants = ALL_RESTAURANTS.filter((r) =>
    favoriteRestaurantIds.includes(r.id)
  );
  const favMemories = ateMemories.filter((m) => m.isFavorite);

  return (
    <TransitionScreen transitionKey="tab-favorites" direction="up">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <SisterAvatar sister="edith" size={46} />
          <View>
            <Text style={styles.title}>Favorites</Text>
            <Text style={styles.subtitle}>
              Our go-to Iloilo spots & sweetest memories
            </Text>
          </View>
        </View>

        {/* Toggle Spots vs Ate! Photos */}
        <View style={styles.segment}>
          <SpringButton
            onPress={() => setSection('spots')}
            style={[styles.segBtn, section === 'spots' && styles.segBtnActive]}
          >
            <Text
              style={[
                styles.segText,
                section === 'spots' && styles.segTextActive,
              ]}
            >
              Iloilo Spots ({favRestaurants.length})
            </Text>
          </SpringButton>
          <SpringButton
            onPress={() => setSection('photos')}
            style={[styles.segBtn, section === 'photos' && styles.segBtnActive]}
          >
            <Text
              style={[
                styles.segText,
                section === 'photos' && styles.segTextActive,
              ]}
            >
              Ate! Photos ({favMemories.length})
            </Text>
          </SpringButton>
        </View>

        {section === 'spots' ? (
          favRestaurants.length === 0 ? (
            <View style={styles.emptyCard}>
              <FluffyEmptyArt />
              <Text style={styles.emptyTitle}>No Favorite Spots Yet</Text>
              <Text style={styles.emptyDesc}>
                Tap the heart icon on any Iloilo cafe, resto, karinderya, samgyup, or ramen spot to keep it here!
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {favRestaurants.map((resto, idx) => {
                const cat = getCategoryMeta(resto.categoryId);
                return (
                  <StaggerItem key={resto.id} index={idx}>
                    <SpringButton
                      onPress={() => onOpenRestaurant(resto)}
                      style={styles.spotCard}
                    >
                      <View style={{ flex: 1, paddingRight: 10 }}>
                        <Text style={styles.spotMeta}>
                          {cat?.title} • {resto.district}
                        </Text>
                        <Text style={styles.spotName}>{resto.name}</Text>
                        <Text style={styles.spotTagline} numberOfLines={2}>
                          {resto.tagline}
                        </Text>
                      </View>
                      <HeartButton
                        isFavorite
                        onToggle={() => toggleFavoriteRestaurant(resto.id)}
                        size={19}
                      />
                    </SpringButton>
                  </StaggerItem>
                );
              })}
            </View>
          )
        ) : favMemories.length === 0 ? (
          <View style={styles.emptyCard}>
            <FluffyEmptyArt />
            <Text style={styles.emptyTitle}>No Favorite Ate! Photos Yet</Text>
            <Text style={styles.emptyDesc}>
              Upload food photos in the Ate! tab and heart your best Iloilo date moments.
            </Text>
          </View>
        ) : (
          <View style={styles.photoGrid}>
            {favMemories.map((mem, idx) => (
              <StaggerItem key={mem.id} index={idx} style={styles.photoCard}>
                <Image source={{ uri: mem.photoUri }} style={styles.photoImg} />
                <View style={styles.photoHeartPos}>
                  <HeartButton
                    isFavorite
                    onToggle={() => toggleFavoriteMemory(mem.id)}
                    size={17}
                  />
                </View>
                <View style={styles.photoInfo}>
                  <Text style={styles.photoResto} numberOfLines={1}>
                    {mem.restaurantName}
                  </Text>
                  <Text style={styles.photoDish} numberOfLines={1}>
                    {mem.dishOrdered}
                  </Text>
                  <View style={styles.ratingRow}>
                    <Ionicons name="star" size={12} color={Colors.neonYellow} />
                    <Text style={styles.ratingText}>{mem.rating}.0</Text>
                  </View>
                </View>
              </StaggerItem>
            ))}
          </View>
        )}
      </ScrollView>
    </TransitionScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 115,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    color: Colors.neonYellow,
    fontSize: 28,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 12.5,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: Colors.bgElevated,
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 6,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: Colors.neonYellow,
  },
  segText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  segTextActive: {
    color: Colors.textOnYellow,
    fontWeight: '900',
  },
  emptyCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: Colors.neonYellowBorder,
    gap: 10,
    marginTop: 8,
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  emptyDesc: {
    color: Colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  list: {
    gap: 12,
  },
  spotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: Colors.neonYellowBorder,
    ...Shadows.card,
  },
  spotMeta: {
    color: Colors.neonYellowSoft,
    fontSize: 11.5,
    fontWeight: '800',
  },
  spotName: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 2,
  },
  spotTagline: {
    color: Colors.textSecondary,
    fontSize: 12.5,
    marginTop: 4,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  photoCard: {
    width: '48.2%',
    backgroundColor: Colors.bgCard,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.neonYellowBorder,
  },
  photoImg: {
    width: '100%',
    height: 135,
    resizeMode: 'cover',
  },
  photoHeartPos: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  photoInfo: {
    padding: 10,
    gap: 2,
  },
  photoResto: {
    color: Colors.neonYellow,
    fontSize: 13.5,
    fontWeight: '800',
  },
  photoDish: {
    color: Colors.textPrimary,
    fontSize: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  ratingText: {
    color: Colors.textSecondary,
    fontSize: 11.5,
    fontWeight: '700',
  },
});
